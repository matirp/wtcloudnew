import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Navbar, Nav, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

const PLANS = [
  { id: '1M', name: '1 Month',  meals: 60,  price: 3000, desc: 'Ideal for short stays & trials' },
  { id: '3M', name: '3 Months', meals: 180, price: 8400, desc: 'Save ₹600 · Most popular' },
  { id: '6M', name: '6 Months', meals: 360, price: 16000, desc: 'Save ₹2,000 · Best value' },
  { id: '1Y', name: '1 Year',   meals: 720, price: 30000, desc: 'Save ₹6,000 · Full year' },
];

const FEATURES = [
  { icon: 'bi-camera-video-fill', title: 'Face Recognition Scanner', desc: 'Fast, contactless meal check-ins using live webcam face matching or Mess ID.' },
  { icon: 'bi-people-fill',       title: 'Subscriber Management',    desc: 'Track active plans, remaining meal credits, and validity dates in one place.' },
  { icon: 'bi-journal-richtext',  title: 'Upcoming Menu Planner',    desc: 'Set Breakfast, Lunch, and Dinner menus for upcoming days.' },
  { icon: 'bi-credit-card-fill',  title: 'Payments & Leaves',        desc: 'Record payments, monitor pending dues, and manage subscriber leave requests.' },
];

export default function AuthPage() {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'plans' | 'features'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Interactive Plan Calculator state (Practical 02)
  const [calcPlan, setCalcPlan] = useState('1M');
  const [calcMembers, setCalcMembers] = useState(1);
  const [calcError, setCalcError] = useState('');

  const selectedPlan = PLANS.find((p) => p.id === calcPlan) || PLANS[0];
  const validMembers = Number.isFinite(calcMembers) && calcMembers >= 1 && calcMembers <= 50;
  const totalCost = validMembers ? selectedPlan.price * calcMembers : 0;

  const handleMembersChange = (val) => {
    const num = Number(val);
    setCalcMembers(num);
    if (!val || Number.isNaN(num) || num < 1 || num > 50) {
      setCalcError('Please enter between 1 and 50 subscribers.');
    } else {
      setCalcError('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(loginForm.email, loginForm.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('admin@mess.local', 'admin123');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#f8fafc' }}
    >
      {/* Top Navigation */}
      <Navbar expand="md" variant="dark" className="py-3 border-bottom border-secondary border-opacity-25">
        <Container>
          <Navbar.Brand
            href="#home"
            onClick={(e) => { e.preventDefault(); setActiveTab('home'); }}
            className="d-flex align-items-center gap-2 fw-bold"
          >
            <span
              className="d-inline-flex align-items-center justify-content-center"
              style={{ width: 36, height: 36, borderRadius: 10, background: '#3b82f6', color: '#fff' }}
            >
              <i className="bi bi-cup-hot-fill" />
            </span>
            MessMgmt
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="landing-nav" />
          <Navbar.Collapse id="landing-nav">
            <Nav className="ms-auto gap-2">
              <Nav.Link active={activeTab === 'home'} onClick={() => setActiveTab('home')}>
                Home &amp; Login
              </Nav.Link>
              <Nav.Link active={activeTab === 'plans'} onClick={() => setActiveTab('plans')}>
                Plans &amp; Calculator
              </Nav.Link>
              <Nav.Link active={activeTab === 'features'} onClick={() => setActiveTab('features')}>
                Features
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Main Content */}
      <Container className="flex-grow-1 d-flex align-items-center py-5">
        {activeTab === 'home' && (
          <Row className="w-100 align-items-center g-5">
            <Col lg={6} className="animate-fade-up">
              <Badge bg="primary" className="mb-3 px-3 py-2 rounded-pill">
                Smart Mess Management System
              </Badge>
              <h1 className="display-5 fw-bold mb-3">
                Manage your mess, meals &amp; members effortlessly.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Track daily attendance with face recognition, manage meal plans, set upcoming menus, and monitor payments—all from one dashboard.
              </p>
              <div className="d-flex flex-wrap gap-2 mb-4">
                <Button variant="outline-light" onClick={() => setActiveTab('plans')}>
                  <i className="bi bi-calculator me-2" />View Plans &amp; Calculator
                </Button>
                <Button variant="outline-info" onClick={() => setActiveTab('features')}>
                  <i className="bi bi-stars me-2" />Explore Features
                </Button>
              </div>
              <Row className="g-2 d-none d-sm-flex">
                <Col xs={4}>
                  <div className="img-zoom rounded-3 shadow-sm" style={{ height: 90 }}>
                    <img
                      src="https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&q=80"
                      alt="Breakfast"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
                <Col xs={4}>
                  <div className="img-zoom rounded-3 shadow-sm" style={{ height: 90 }}>
                    <img
                      src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80"
                      alt="Lunch"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
                <Col xs={4}>
                  <div className="img-zoom rounded-3 shadow-sm" style={{ height: 90 }}>
                    <img
                      src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80"
                      alt="Dinner"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
              </Row>
            </Col>

            <Col lg={6} className="d-flex justify-content-lg-end animate-fade-up">
              <Card className="shadow-lg border-0 text-dark card-hover" style={{ width: '100%', maxWidth: 420, borderRadius: 16 }}>
                <Card.Body className="p-4">
                  <div className="text-center mb-4">
                    <h4 className="fw-bold mb-1">Manager Sign In</h4>
                    <p className="text-muted small mb-0">Sign in to access your mess dashboard</p>
                  </div>

                  {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

                  <Form onSubmit={handleLogin}>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold">Email</Form.Label>
                      <Form.Control
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      />
                    </Form.Group>
                    <Form.Group className="mb-4">
                      <Form.Label className="small fw-semibold">Password</Form.Label>
                      <Form.Control
                        type="password"
                        required
                        placeholder="Enter password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      />
                    </Form.Group>
                    <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={submitting}>
                      {submitting ? <Spinner size="sm" /> : 'Sign In'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline-secondary"
                      className="w-100 py-2 mt-2 fw-semibold"
                      disabled={submitting}
                      onClick={handleDemoLogin}
                    >
                      <i className="bi bi-lightning-charge me-1" />
                      Demo Quick Login (Admin)
                    </Button>
                  </Form>

                  <div className="text-center mt-4 pt-3 border-top">
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-decoration-none text-muted p-0"
                      onClick={() => setShowContact((prev) => !prev)}
                    >
                      <i className="bi bi-info-circle me-1" />
                      Contact the admin for registering your mess.
                    </button>
                    {showContact && (
                      <div className="mt-3 p-3 bg-light rounded-3 text-start small">
                        <div className="fw-semibold mb-1 text-dark">Admin Contact Details</div>
                        <div className="text-muted">
                          <i className="bi bi-envelope me-2" />
                          <a href="mailto:admin@messmgmt.com" className="text-decoration-none">admin@messmgmt.com</a>
                        </div>
                        <div className="text-muted mt-1">
                          <i className="bi bi-telephone me-2" />
                          <a href="tel:+919876543210" className="text-decoration-none">+91 98765 43210</a>
                        </div>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {activeTab === 'plans' && (
          <div className="w-100 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="fw-bold">Meal Plans &amp; Cost Calculator</h2>
              <p className="text-light opacity-75">Compare subscription plans and estimate total cost.</p>
            </div>
            <Row className="g-3 mb-4">
              {PLANS.map((p) => (
                <Col md={6} lg={3} key={p.id}>
                  <Card
                    className={`h-100 border-0 text-dark ${calcPlan === p.id ? 'border border-primary border-3' : ''}`}
                    style={{ borderRadius: 14, cursor: 'pointer' }}
                    onClick={() => setCalcPlan(p.id)}
                  >
                    <Card.Body className="p-4">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h5 className="fw-bold mb-0">{p.name}</h5>
                        <Badge bg="primary">{p.meals} meals</Badge>
                      </div>
                      <div className="fs-3 fw-bold text-primary mb-2">₹{p.price.toLocaleString('en-IN')}</div>
                      <p className="text-muted small mb-0">{p.desc}</p>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            <Card className="border-0 text-dark mx-auto" style={{ maxWidth: 540, borderRadius: 14 }}>
              <Card.Body className="p-4">
                <h5 className="fw-bold mb-3"><i className="bi bi-calculator me-2 text-primary" />Quick Cost Calculator</h5>
                <Row className="g-3 align-items-end">
                  <Col sm={6}>
                    <Form.Label className="small fw-semibold">Select Plan</Form.Label>
                    <Form.Select value={calcPlan} onChange={(e) => setCalcPlan(e.target.value)}>
                      {PLANS.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col sm={6}>
                    <Form.Label className="small fw-semibold">Subscribers (1–50)</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      max={50}
                      value={calcMembers}
                      onChange={(e) => handleMembersChange(e.target.value)}
                      isInvalid={!!calcError}
                    />
                  </Col>
                </Row>
                {calcError && <div className="text-danger small mt-2">{calcError}</div>}
                <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                  <span className="text-muted">Estimated Total:</span>
                  <span className="fs-4 fw-bold text-primary">₹{totalCost.toLocaleString('en-IN')}</span>
                </div>
              </Card.Body>
            </Card>
          </div>
        )}

        {activeTab === 'features' && (
          <div className="w-100 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="fw-bold">Everything You Need to Run a Mess</h2>
              <p className="text-light opacity-75">Built for speed, accuracy, and daily operations.</p>
            </div>
            <Row className="g-4">
              {FEATURES.map((f) => (
                <Col md={6} key={f.title}>
                  <Card className="h-100 border-0 text-dark" style={{ borderRadius: 14 }}>
                    <Card.Body className="p-4 d-flex gap-3">
                      <div
                        className="d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: 48, height: 48, borderRadius: 12, background: '#eff6ff', color: '#3b82f6', fontSize: 22 }}
                      >
                        <i className={`bi ${f.icon}`} />
                      </div>
                      <div>
                        <h5 className="fw-bold mb-1">{f.title}</h5>
                        <p className="text-muted small mb-0">{f.desc}</p>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </Container>

      <footer className="text-center py-3 border-top border-secondary border-opacity-25 small text-light opacity-50">
        MessMgmt · Mess Management System
      </footer>
    </div>
  );
}
