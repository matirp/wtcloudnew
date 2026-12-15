import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Navbar, Nav, Badge, Modal } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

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

const STEPS = [
  { step: '01', icon: 'bi-person-plus-fill', title: 'Enroll Subscribers', desc: 'Add mess members with a plan and optional webcam face enrollment. Each member gets a numeric Mess ID.' },
  { step: '02', icon: 'bi-calendar2-week',   title: 'Set Upcoming Menu',  desc: 'Plan Breakfast, Lunch, and Dinner items for upcoming days from the Menu page.' },
  { step: '03', icon: 'bi-camera-video',     title: 'Scan Face or ID',    desc: 'At mealtime, members check in via live face recognition or manual Mess ID lookup.' },
  { step: '04', icon: 'bi-graph-up-arrow',   title: 'Track Everything',   desc: 'Meal credits decrement automatically while attendance, payments, and leaves stay up to date.' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

export default function AuthPage() {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('home');
  const [modalMode, setModalMode] = useState(null); // 'login' | 'register' | null
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    planType: '1M',
    password: '',
  });
  const [regErrors, setRegErrors] = useState({});

  const scrollTo = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const ids = ['home', 'features', 'how-it-works'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const openModal = (mode) => {
    setError('');
    setLoginErrors({});
    setRegErrors({});
    setModalMode(mode);
  };

  const closeModal = () => {
    setModalMode(null);
    setError('');
  };

  const validateLogin = () => {
    const errs = {};
    if (!EMAIL_RE.test(loginForm.email.trim())) errs.email = 'Enter a valid email address.';
    if (loginForm.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateRegister = () => {
    const errs = {};
    if (regForm.name.trim().length < 2) errs.name = 'Name must be at least 2 characters.';
    if (!EMAIL_RE.test(regForm.email.trim())) errs.email = 'Enter a valid email address.';
    if (!PHONE_RE.test(regForm.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number.';
    if (regForm.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    setRegErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateLogin()) return;
    setSubmitting(true);
    try {
      await login(loginForm.email.trim(), loginForm.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateRegister()) return;
    setSubmitting(true);
    try {
      await register({
        ...regForm,
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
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
      <Navbar
        expand="md"
        variant="dark"
        sticky="top"
        className="py-3 border-bottom border-secondary border-opacity-25"
        style={{ background: 'rgba(15, 23, 42, 0.92)', backdropFilter: 'blur(8px)' }}
      >
        <Container>
          <Navbar.Brand
            href="#home"
            onClick={(e) => { e.preventDefault(); scrollTo('home'); }}
            className="d-flex align-items-center gap-2 fw-bold"
          >
            <span
              className="d-inline-flex align-items-center justify-content-center"
              style={{ width: 36, height: 36, borderRadius: 10, background: '#3b82f6', color: '#fff' }}
            >
              <i className="bi bi-cup-hot-fill" />
            </span>
            DineSync
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="landing-nav" />
          <Navbar.Collapse id="landing-nav">
            <Nav className="ms-auto align-items-md-center gap-2">
              <Nav.Link href="#home" active={activeSection === 'home'} onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>
                Home
              </Nav.Link>
              <Nav.Link href="#features" active={activeSection === 'features'} onClick={(e) => { e.preventDefault(); scrollTo('features'); }}>
                Features
              </Nav.Link>
              <Nav.Link href="#how-it-works" active={activeSection === 'how-it-works'} onClick={(e) => { e.preventDefault(); scrollTo('how-it-works'); }}>
                How It Works
              </Nav.Link>
              <div className="d-flex gap-2 ms-md-2 mt-2 mt-md-0 align-items-center">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={toggleTheme}
                  title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className="text-light border-secondary"
                >
                  <i className={`bi ${theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-stars-fill'}`} />
                </Button>
                <Button variant="outline-light" size="sm" className="px-3 fw-semibold" onClick={() => openModal('register')}>
                  Register
                </Button>
                <Button variant="primary" size="sm" className="px-3 fw-semibold" onClick={() => openModal('login')}>
                  Login
                </Button>
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Main Scrollable Content */}
      <Container className="flex-grow-1 py-5">
        <section id="home" className="py-4 mb-5">
          <Row className="w-100 align-items-center g-5">
            <Col lg={7} className="animate-fade-up">
              <Badge bg="primary" className="mb-3 px-3 py-2 rounded-pill">
                Smart Mess Management System
              </Badge>
              <h1 className="display-5 fw-bold mb-3">
                Manage your mess, meals &amp; members effortlessly.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Track daily attendance with face recognition, manage meal plans, set upcoming menus, and monitor payments—all from one dashboard.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Button variant="primary" className="btn-glow" onClick={() => openModal('login')}>
                  <i className="bi bi-box-arrow-in-right me-2" />Get Started
                </Button>
                <Button variant="outline-info" className="btn-glow" onClick={() => scrollTo('features')}>
                  <i className="bi bi-stars me-2" />Explore Features
                </Button>
              </div>
            </Col>

            <Col lg={5} className="animate-fade-up hero-glow">
              <Row className="g-3 position-relative" style={{ zIndex: 1 }}>
                <Col xs={6}>
                  <div className="img-zoom rounded-4 shadow-lg animate-float" style={{ height: 150 }}>
                    <img
                      src="https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&q=80"
                      alt="Breakfast"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="img-zoom rounded-4 shadow-lg animate-float-delay" style={{ height: 150 }}>
                    <img
                      src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80"
                      alt="Lunch"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
                <Col xs={12}>
                  <div className="img-zoom rounded-4 shadow-lg" style={{ height: 150 }}>
                    <img
                      src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80"
                      alt="Dinner"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </section>

        <section id="features" className="py-5 mb-5 border-top border-secondary border-opacity-25">
          <div className="w-100 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="fw-bold">Everything You Need to Run a Mess</h2>
              <p className="text-light opacity-75">Built for speed, accuracy, and daily operations.</p>
            </div>
            <Row className="g-4">
              {FEATURES.map((f) => (
                <Col md={6} key={f.title}>
                  <Card className="h-100 border-0 text-dark card-hover" style={{ borderRadius: 14 }}>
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
        </section>

        <section id="how-it-works" className="py-5 border-top border-secondary border-opacity-25">
          <div className="w-100 animate-fade-up">
            <div className="text-center mb-4">
              <h2 className="fw-bold">How DineSync Works</h2>
              <p className="text-light opacity-75">Get your mess up and running in four simple steps.</p>
            </div>
            <Row className="g-4">
              {STEPS.map((s) => (
                <Col md={6} lg={3} key={s.step}>
                  <Card className="h-100 border-0 text-dark card-hover" style={{ borderRadius: 14 }}>
                    <Card.Body className="p-4">
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <span className="badge bg-primary rounded-pill px-3 py-2">Step {s.step}</span>
                        <i className={`bi ${s.icon} text-primary`} style={{ fontSize: 22 }} />
                      </div>
                      <h5 className="fw-bold mb-2">{s.title}</h5>
                      <p className="text-muted small mb-0">{s.desc}</p>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        </section>
      </Container>

      <footer className="text-center py-3 border-top border-secondary border-opacity-25 small text-light opacity-50">
        DineSync · Mess Management System
      </footer>

      {/* Login / Register Popup Modal with Blurred Backdrop */}
      <Modal
        show={!!modalMode}
        onHide={closeModal}
        centered
        size="sm"
        backdropClassName="modal-blur-backdrop"
        contentClassName="border-0 shadow-lg"
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold fs-5">
            {modalMode === 'login' ? 'Sign In' : 'Register Account'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2 pb-4 px-4">
          {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

          {modalMode === 'login' ? (
            <Form noValidate onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Email</Form.Label>
                <Form.Control
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  isInvalid={!!loginErrors.email}
                />
                <Form.Control.Feedback type="invalid">{loginErrors.email}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Password</Form.Label>
                <Form.Control
                  type="password"
                  required
                  minLength={6}
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  isInvalid={!!loginErrors.password}
                />
                <Form.Control.Feedback type="invalid">{loginErrors.password}</Form.Control.Feedback>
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
                Demo Quick Login (Owner)
              </Button>
            </Form>
          ) : (
            <Form noValidate onSubmit={handleRegister}>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Full Name</Form.Label>
                <Form.Control
                  type="text"
                  required
                  minLength={2}
                  placeholder="John Doe"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  isInvalid={!!regErrors.name}
                />
                <Form.Control.Feedback type="invalid">{regErrors.name}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Email</Form.Label>
                <Form.Control
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  isInvalid={!!regErrors.email}
                />
                <Form.Control.Feedback type="invalid">{regErrors.email}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Phone</Form.Label>
                <Form.Control
                  type="tel"
                  required
                  pattern="\d{10}"
                  placeholder="9876543210"
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  isInvalid={!!regErrors.phone}
                />
                <Form.Control.Feedback type="invalid">{regErrors.phone}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Plan</Form.Label>
                <Form.Select
                  value={regForm.planType}
                  onChange={(e) => setRegForm({ ...regForm, planType: e.target.value })}
                >
                  {PLANS.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.meals} meals)</option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Password</Form.Label>
                <Form.Control
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  isInvalid={!!regErrors.password}
                />
                <Form.Control.Feedback type="invalid">{regErrors.password}</Form.Control.Feedback>
              </Form.Group>
              <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={submitting}>
                {submitting ? <Spinner size="sm" /> : 'Create Account'}
              </Button>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
