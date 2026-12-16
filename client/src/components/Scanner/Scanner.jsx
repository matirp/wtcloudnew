import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Card, Button, Form, Alert, Row, Col,
  Badge, InputGroup, Container, Spinner, ProgressBar, Tab, Tabs,
} from 'react-bootstrap';
import { customerAPI } from '../../api/customers';
import { attendanceAPI } from '../../api/attendance';
import {
  loadModels, detectFaceFull, detectFromImage,
  matchDescriptor, drawDetection, captureAveragedDescriptor,
} from './faceApi';
import FaceOverlay from './FaceOverlay';
import { getMealSlot, allowedSlots, MEAL_SLOTS, formatDate, isExpired } from '../../utils/slot';

const STATUS_VARIANT = { Paid: 'success', Pending: 'warning', Partial: 'info' };

export default function Scanner() {
  const videoRef     = useRef(null);
  const canvasRef    = useRef(null);
  const streamRef    = useRef(null);
  const matchRef     = useRef(null);
  const trackRef     = useRef(null);
  const enrolledRef  = useRef([]);
  const matchCustomerRef  = useRef(null);
  const faceGoneTimerRef  = useRef(null); // timer to clear card when face leaves

  // ── general state ──────────────────────────────────────────────────────────
  const [modelStatus,   setModelStatus]   = useState('loading');
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [cameraOn,      setCameraOn]      = useState(false);
  const [scanning,      setScanning]      = useState(false);
  const [statusMsg,     setStatusMsg]     = useState('');
  const [debugLine,     setDebugLine]     = useState('');
  const [warnings,      setWarnings]      = useState([]);

  // ── identified customer + check-in ────────────────────────────────────────
  const [matchCustomer, setMatchCustomer] = useState(null);
  const [manualId,      setManualId]      = useState('');
  const [mealSlot,      setMealSlot]      = useState(getMealSlot() || 'Breakfast');
  const [checkinMsg,    setCheckinMsg]    = useState('');
  const [checkinError,  setCheckinError]  = useState('');

  // ── re-enroll ──────────────────────────────────────────────────────────────
  const [reEnrolling,     setReEnrolling]     = useState(false);
  const [reEnrollMsg,     setReEnrollMsg]     = useState('');
  const [reEnrollTarget,  setReEnrollTarget]  = useState(null);
  const [captureProgress, setCaptureProgress] = useState(0);

  const warn = (msg) => setWarnings((w) => (w.includes(msg) ? w : [...w, msg]));

  // ── camera helpers ─────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (streamRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraOn(true);
      }
    } catch (err) {
      warn('Webcam: ' + err.message + '. Use Photo Match or Manual ID Lookup.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (matchRef.current)  { clearInterval(matchRef.current);  matchRef.current  = null; }
    if (trackRef.current)  { clearInterval(trackRef.current);  trackRef.current  = null; }
    if (faceGoneTimerRef.current) { clearTimeout(faceGoneTimerRef.current); faceGoneTimerRef.current = null; }
    setScanning(false);
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    setCameraOn(false);
    if (canvasRef.current) canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  }, []);

  const loadEnrolled = async () => {
    const res = await customerAPI.faces();
    enrolledRef.current = res.data;
    setEnrolledCount(res.data.length);
    return res.data;
  };

  // ── mount ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatusMsg('Loading face recognition models…');
      try {
        await loadModels();
        if (cancelled) return;
        setModelStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setModelStatus('error');
        warn('Models failed to load — check client/public/models/. Photo match & manual lookup still work.');
      }
      try {
        const data = await loadEnrolled();
        if (!cancelled) setStatusMsg('');
      } catch { if (!cancelled) warn('Could not load enrolled faces.'); }
      if (!cancelled) await startCamera();
    })();
    return () => { cancelled = true; stopCamera(); };
  }, []); // eslint-disable-line

  // ── overlay ────────────────────────────────────────────────────────────────
  const drawOverlay = useCallback((result, label, color) => {
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    if (!canvas || !video) return;
    const rect = video.getBoundingClientRect();
    canvas.width  = rect.width  || video.videoWidth  || 640;
    canvas.height = rect.height || video.videoHeight || 480;
    drawDetection(canvas, result, label, color);
  }, []);

  // ── live scanning loop ─────────────────────────────────────────────────────
  // Two loops run in parallel:
  //   trackRef  — 200ms: draws the detection box, clears card when face disappears
  //   matchRef  — 700ms: continuous recognition — identifies enrolled, shows
  //               "Unknown" for unenrolled, clears card when face leaves frame
  const consecutiveRef  = useRef(0);   // consecutive match count for the same person
  const lastMessIdRef   = useRef(null); // tracks who was last matched

  const startScanning = () => {
    if (modelStatus !== 'ready') { warn('Models not ready yet.'); return; }
    if (!cameraOn) { warn('Camera not available. Use Photo Match or Manual ID Lookup.'); return; }
    setWarnings([]); setCheckinMsg(''); setCheckinError('');
    consecutiveRef.current  = 0;
    lastMessIdRef.current   = null;
    setScanning(true);
    setStatusMsg('Scanning… look directly at the camera.');

    // ── Tracking loop — 200ms ─────────────────────────────────────────────
    trackRef.current = setInterval(async () => {
      try {
        const video = videoRef.current;
        if (!video || video.readyState < 2) return;
        const result = await detectFaceFull(video);
        if (!result) {
          // No face in frame — clear the overlay and the card after 1.5s
          drawOverlay(null, null);
          if (faceGoneTimerRef.current) return;
          faceGoneTimerRef.current = setTimeout(() => {
            // Only auto-clear if the person walked away (no manual lookup active)
            if (matchCustomerRef.current) {
              matchCustomerRef.current = null;
              setMatchCustomer(null);
              setCheckinMsg('');
              setCheckinError('');
              consecutiveRef.current = 0;
              lastMessIdRef.current  = null;
              setStatusMsg('No face detected — waiting for next person…');
            }
            faceGoneTimerRef.current = null;
          }, 1500);
          return;
        }
        // Face is present — cancel any pending clear timer
        if (faceGoneTimerRef.current) {
          clearTimeout(faceGoneTimerRef.current);
          faceGoneTimerRef.current = null;
        }
        const isMatched = !!matchCustomerRef.current && matchCustomerRef.current !== 'unknown';
        const isUnknown = matchCustomerRef.current === 'unknown';
        drawOverlay(result,
          isMatched ? matchCustomerRef.current.name : isUnknown ? 'Unknown' : null,
          isMatched ? '#28a745' : isUnknown ? '#ef4444' : '#ffc107'
        );
      } catch { /* ignore per-frame errors */ }
    }, 200);

    // ── Matching loop — 700ms ─────────────────────────────────────────────
    matchRef.current = setInterval(async () => {
      try {
        const video = videoRef.current;
        if (!video || video.readyState < 2) return;

        const result = await detectFaceFull(video);
        if (!result) {
          setDebugLine('No face in frame');
          return;
        }

        setDebugLine(`score=${result.detection?.score?.toFixed(3)}`);

        const customers = enrolledRef.current;

        // No enrolled faces at all
        if (customers.length === 0) {
          setStatusMsg('Face detected — no enrolled subscribers. Enroll via Customers → Edit.');
          return;
        }

        let m;
        try { m = matchDescriptor(customers, result.descriptor); }
        catch (e) { setDebugLine('match error: ' + e.message); return; }

        const distStr = m.distance.toFixed(3);
        setDebugLine(`matched=${m.matched} dist=${distStr} closest="${m.closest}"`);

        if (!m.matched) {
          // ── Unknown person ───────────────────────────────────────────────
          consecutiveRef.current = 0;
          lastMessIdRef.current  = null;
          // Show unknown card only if no one is currently matched
          if (!matchCustomerRef.current) {
            matchCustomerRef.current = 'unknown';
            setMatchCustomer('unknown');
            setStatusMsg('Unknown person detected — not enrolled in this mess');
          }
          return;
        }

        // Already verified for this person — keep showing "Verified"
        if (matchCustomerRef.current && matchCustomerRef.current !== 'unknown' &&
            matchCustomerRef.current.messId === m.messId) {
          return;
        }

        // ── Potential match — require 3 consecutive frames ───────────────
        if (lastMessIdRef.current !== m.messId) {
          consecutiveRef.current = 1;
          lastMessIdRef.current  = m.messId;
        } else {
          consecutiveRef.current += 1;
        }

        if (consecutiveRef.current < 3) {
          setStatusMsg('Verifying…');
          return;
        }

        // ── Confirmed match ───────────────────────────────────────────────
        const res = await customerAPI.byMess(m.messId);
        applyMatch(res.data);
        setStatusMsg('Verified');
      } catch (frameErr) { setDebugLine('frame error: ' + frameErr.message); }
    }, 700);
  };

  const stopScanning = () => {
    if (matchRef.current)  { clearInterval(matchRef.current);  matchRef.current  = null; }
    if (trackRef.current)  { clearInterval(trackRef.current);  trackRef.current  = null; }
    if (faceGoneTimerRef.current) { clearTimeout(faceGoneTimerRef.current); faceGoneTimerRef.current = null; }
    consecutiveRef.current = 0;
    lastMessIdRef.current  = null;
    setScanning(false);
    drawOverlay(null, null);
    clearMatch();
    setStatusMsg('Scanning stopped.');
  };

  // Helper: set identified customer state from any match source
  const applyMatch = (customer) => {
    matchCustomerRef.current = customer;
    setMatchCustomer(customer);
    setReEnrollTarget(customer);
    const auto    = getMealSlot();
    const allowed = allowedSlots(customer.planType);
    setMealSlot(auto && allowed.includes(auto) ? auto : allowed[0] || 'Breakfast');
  };

  // ── manual ID lookup ───────────────────────────────────────────────────────
  const manualLookup = async (e) => {
    e?.preventDefault();
    setCheckinMsg(''); setCheckinError('');
    if (!manualId.trim()) return;
    try {
      const res = await customerAPI.byMess(manualId.trim().toUpperCase());
      applyMatch(res.data);
      setStatusMsg(`Loaded: ${res.data.name}`);
    } catch (err) {
      warn(err.response?.data?.message || 'Customer not found');
      setMatchCustomer(null);
    }
  };

  // ── re-enroll ──────────────────────────────────────────────────────────────
  const doReEnroll = async (customer) => {
    if (!cameraOn) { warn('Camera needed for re-enrollment.'); return; }
    setReEnrolling(true); setReEnrollMsg(''); setCaptureProgress(0);
    // Stop matching loop only — keep tracking loop so the box keeps showing
    if (matchRef.current) { clearInterval(matchRef.current); matchRef.current = null; }
    setScanning(false);
    try {
      setReEnrollMsg('Hold still — capturing 5 frames…');
      const prog = setInterval(() => setCaptureProgress((p) => Math.min(p + 20, 95)), 350);
      const result = await captureAveragedDescriptor(videoRef.current, 5, 350);
      clearInterval(prog); setCaptureProgress(100);
      if (!result) {
        setReEnrollMsg('❌ No face detected. Make sure your face is visible and well-lit.');
        return;
      }
      await customerAPI.setFace(customer._id, Array.from(result.descriptor));
      await loadEnrolled();
      setReEnrollMsg(`✅ Re-enrolled ${customer.name} (${result.framesUsed} frames). Try scanning again.`);
    } catch (err) {
      setReEnrollMsg('❌ Re-enrollment failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setReEnrolling(false); setCaptureProgress(0);
    }
  };

  // ── check-in ───────────────────────────────────────────────────────────────
  const doCheckin = async () => {
    setCheckinMsg(''); setCheckinError('');
    try {
      const res = await attendanceAPI.checkin(matchCustomer.messId, mealSlot);
      setMatchCustomer(res.data.customer);
      setCheckinMsg(`✓ Checked in — ${mealSlot} for ${res.data.customer.name}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-in failed';
      if (err.response?.status === 409) setCheckinMsg(`ℹ ${msg}`);
      else setCheckinError(msg);
    }
  };

  const clearMatch = () => {
    matchCustomerRef.current = null;
    consecutiveRef.current   = 0;
    lastMessIdRef.current    = null;
    setMatchCustomer(null); setCheckinMsg(''); setCheckinError('');
    setReEnrollTarget(null); setReEnrollMsg('');
  };

  const canScan = modelStatus === 'ready' && cameraOn;
  const slots   = matchCustomer ? allowedSlots(matchCustomer.planType) : MEAL_SLOTS;

  return (
    <Container fluid="xxl">
      {/* ── Header ── */}
      <div className="page-header d-flex align-items-center justify-content-between">
        <div>
          <h2>Face Scanner</h2>
          <p>Identify subscribers by face or Mess ID</p>
        </div>
        <div className="d-flex align-items-center gap-3">
          {modelStatus === 'loading' && (
            <span className="text-muted small d-flex align-items-center gap-2">
              <div className="spinner-border spinner-border-sm" /> Loading models…
            </span>
          )}
          {modelStatus === 'error' && (
            <span className="badge" style={{ background: '#fef2f2', color: '#ef4444', borderRadius: 8, padding: '6px 12px', fontSize: 13 }}>
              <i className="bi bi-exclamation-triangle me-1" />Models not loaded
            </span>
          )}
        </div>
      </div>

      {warnings.map((w, i) => (
        <Alert key={i} variant="warning" dismissible onClose={() => setWarnings((ws) => ws.filter((_, j) => j !== i))}>
          {w}
        </Alert>
      ))}

      <Row className="g-3">
        {/* ── Left column ── */}
        <Col lg={7}>
          <Card className="shadow-sm">
            <Card.Body>
              <Tabs defaultActiveKey="live" className="mb-3">

                {/* Live Webcam tab */}
                <Tab eventKey="live" title={<><i className="bi bi-camera-video me-1" />Live Webcam</>}>
                  <div style={{ position: 'relative', background: '#111', borderRadius: 8, overflow: 'hidden' }}>
                    <video
                      ref={videoRef}
                      style={{ display: 'block', width: '100%', maxHeight: 380, objectFit: 'cover' }}
                      autoPlay muted playsInline
                    />
                    <FaceOverlay canvasRef={canvasRef} />
                  </div>
                  <p className="mt-2 mb-1 text-muted small" style={{ minHeight: 36 }}>{statusMsg}</p>
                  <div className="d-flex flex-wrap gap-2">
                    {!scanning
                      ? <Button variant="primary" onClick={startScanning} disabled={!canScan}>
                          {modelStatus === 'loading' ? <><Spinner size="sm" className="me-1" />Loading…</> : <><i className="bi bi-play-fill me-1" />Start Scanning</>}
                        </Button>
                      : <Button variant="danger" onClick={stopScanning}><i className="bi bi-stop-fill me-1" />Stop</Button>
                    }
                    <Button variant="outline-secondary" onClick={async () => { stopCamera(); await startCamera(); }}>
                      <i className="bi bi-arrow-clockwise me-1" />Restart Camera
                    </Button>
                  </div>
                </Tab>

              </Tabs>
            </Card.Body>
          </Card>

          {/* Manual Mess ID lookup */}
          <Card className="shadow-sm mt-3">
            <Card.Body>
              <h6 className="mb-2">Manual Mess ID Lookup</h6>
              <Form onSubmit={manualLookup}>
                <InputGroup>
                  <Form.Control placeholder="e.g. MESS-0001" value={manualId} onChange={(e) => setManualId(e.target.value)} />
                  <Button type="submit" variant="primary">Look Up</Button>
                </InputGroup>
              </Form>
            </Card.Body>
          </Card>

          {/* Re-enroll panel */}
          {reEnrollTarget && (
            <Card className="shadow-sm mt-3 border-warning">
              <Card.Body>
                <h6 className="mb-1">🔄 Re-enroll Face <span className="text-muted fw-normal">— {reEnrollTarget.name}</span></h6>
                <p className="text-muted small mb-2">
                  Recognition not working? Re-capture using 5 averaged frames for higher accuracy.
                </p>
                {captureProgress > 0 && captureProgress < 100 && (
                  <ProgressBar animated now={captureProgress} label={`${captureProgress}%`} className="mb-2" />
                )}
                {reEnrollMsg && (
                  <Alert variant={reEnrollMsg.startsWith('✅') ? 'success' : 'danger'} className="py-2 mb-2">{reEnrollMsg}</Alert>
                )}
                <Button variant="warning" size="sm" disabled={reEnrolling || !cameraOn} onClick={() => doReEnroll(reEnrollTarget)}>
                  {reEnrolling ? <><Spinner size="sm" className="me-1" />Capturing…</> : <><i className="bi bi-camera me-1" />Re-enroll Now (5 frames)</>}
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* ── Right column: subscriber card + check-in ── */}
        <Col lg={5}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <h6 className="text-muted mb-3">Subscriber Details</h6>
              {!matchCustomer ? (
                <div className="text-center text-muted py-4">
                  <div style={{ fontSize: 48 }}>👤</div>
                  <p className="mt-2">No subscriber identified yet.<br />Scan a face or enter a Mess ID.</p>
                </div>
              ) : matchCustomer === 'unknown' ? (
                <div className="text-center py-4">
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                    <i className="bi bi-person-x-fill" style={{ fontSize: 36, color: '#ef4444' }} />
                  </div>
                  <h5 style={{ color: '#ef4444' }}>Unknown Person</h5>
                  <p className="text-muted small mb-3">This person is not enrolled in this mess.<br />They do not have an active subscription.</p>
                  <div className="alert py-2 small" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: 10 }}>
                    <i className="bi bi-shield-x me-2" />Access not permitted
                  </div>
                  <Button variant="outline-primary" size="sm" className="mt-2" onClick={() => window.location.href='/customers/new'}>
                    <i className="bi bi-person-plus me-1" />Enroll this person
                  </Button>
                </div>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="mb-0">{matchCustomer.name}</h5>
                      <code className="text-muted">{matchCustomer.messId}</code>
                    </div>
                    <div className="text-end">
                      {matchCustomer.active ? <Badge bg="success">active</Badge> : <Badge bg="secondary">inactive</Badge>}
                      {isExpired(matchCustomer.validityDate) && <Badge bg="danger" className="ms-1">expired</Badge>}
                    </div>
                  </div>
                  <hr className="my-2" />
                  <Row className="small g-2 mb-2">
                    <Col xs={6}><span className="text-muted">Plan</span><br /><strong>{matchCustomer.planType}</strong></Col>
                    <Col xs={6}><span className="text-muted">Payment</span><br /><Badge bg={STATUS_VARIANT[matchCustomer.paymentStatus]}>{matchCustomer.paymentStatus}</Badge></Col>
                    <Col xs={6}><span className="text-muted">Valid until</span><br /><strong>{formatDate(matchCustomer.validityDate)}</strong></Col>
                    <Col xs={6}><span className="text-muted">Meals left</span><br /><strong style={{ fontSize: 20 }}>{matchCustomer.mealsRemaining}</strong></Col>
                    <Col xs={6}><span className="text-muted">Phone</span><br /><strong>{matchCustomer.phone}</strong></Col>
                  </Row>
                  <hr className="my-2" />
                  <Form.Label className="mb-1">
                    Meal Slot <span className="text-muted small">(auto: {getMealSlot() || 'outside hours'})</span>
                  </Form.Label>
                  <Form.Select value={mealSlot} onChange={(e) => setMealSlot(e.target.value)}>
                    {MEAL_SLOTS.map((s) => (
                      <option key={s} value={s} disabled={!slots.includes(s)}>
                        {s}{!slots.includes(s) ? ' — not in plan' : ''}
                      </option>
                    ))}
                  </Form.Select>
                  <Button className="mt-3 w-100" variant="success" size="lg" onClick={doCheckin}
                    disabled={!matchCustomer.active || isExpired(matchCustomer.validityDate) || matchCustomer.mealsRemaining <= 0}>
                    <i className="bi bi-check-circle me-2" />Check In ({mealSlot})
                  </Button>
                  {checkinMsg   && <Alert variant={checkinMsg.startsWith('ℹ') ? 'info' : 'success'} className="mt-2 mb-0 py-2">{checkinMsg}</Alert>}
                  {checkinError && <Alert variant="danger" className="mt-2 mb-0 py-2">{checkinError}</Alert>}
                  <Button variant="outline-secondary" size="sm" className="mt-2 w-100" onClick={clearMatch}>
                    <i className="bi bi-arrow-left-circle me-1" />Clear / next person
                  </Button>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* How the Scanner Works Guide */}
      <Card className="app-card border-0 mt-4">
        <Card.Body className="p-4">
          <h5 className="fw-bold mb-3">
            <i className="bi bi-info-circle me-2 text-primary" />
            How the Scanner Works
          </h5>
          <Row className="g-3">
            <Col md={3}>
              <div className="p-3 rounded-3 bg-light h-100">
                <div className="fw-semibold mb-1"><span className="badge bg-primary me-2">1</span>Start Camera</div>
                <p className="text-muted small mb-0">Click <strong>Start Scanning</strong> to turn on live face detection via your webcam.</p>
              </div>
            </Col>
            <Col md={3}>
              <div className="p-3 rounded-3 bg-light h-100">
                <div className="fw-semibold mb-1"><span className="badge bg-primary me-2">2</span>Face or Mess ID</div>
                <p className="text-muted small mb-0">Enrolled members are matched automatically, or you can enter their numeric <strong>Mess ID</strong> below.</p>
              </div>
            </Col>
            <Col md={3}>
              <div className="p-3 rounded-3 bg-light h-100">
                <div className="fw-semibold mb-1"><span className="badge bg-primary me-2">3</span>Verify &amp; Slot</div>
                <p className="text-muted small mb-0">Review the subscriber's remaining meals and validity. The current meal slot is auto-selected.</p>
              </div>
            </Col>
            <Col md={3}>
              <div className="p-3 rounded-3 bg-light h-100">
                <div className="fw-semibold mb-1"><span className="badge bg-primary me-2">4</span>Check In</div>
                <p className="text-muted small mb-0">Click <strong>Check In</strong> to log attendance and deduct 1 meal credit. Duplicate check-ins are blocked.</p>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  );
}
