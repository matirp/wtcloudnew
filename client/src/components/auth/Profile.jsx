import { Card, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  const ownerName = user?.name || 'Rajesh Sharma';
  const messName = user?.messName || "Sharma's Mess";
  const roleLabel = user?.role === 'admin' ? 'Owner' : (user?.role || 'Owner');

  return (
    <div className="animate-fade-up">
      <div className="page-header mb-4">
        <h2>Owner Profile</h2>
        <p>Account details and session</p>
      </div>

      <Card className="app-card border-0" style={{ maxWidth: 480 }}>
        <Card.Body className="p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'linear-gradient(135deg,#3b82f6,#6366f1)',
                color: '#fff',
                fontSize: 26,
              }}
            >
              <i className="bi bi-person-fill" />
            </div>
            <div>
              <h5 className="fw-bold mb-1">{ownerName}</h5>
              <Badge bg="primary" className="text-capitalize">{roleLabel}</Badge>
            </div>
          </div>

          <div className="border-top pt-3 mb-4">
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Owner Name</span>
              <span className="fw-semibold small">{ownerName}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Mess Name</span>
              <span className="fw-semibold small">{messName}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Email</span>
              <span className="fw-semibold small">{user?.email || 'admin@mess.local'}</span>
            </div>
            <div className="d-flex justify-content-between py-2">
              <span className="text-muted small">Role</span>
              <span className="fw-semibold small text-capitalize">{roleLabel}</span>
            </div>
          </div>

          <Button variant="outline-danger" className="w-100 py-2 fw-semibold" onClick={logout}>
            <i className="bi bi-box-arrow-right me-2" />
            Sign Out
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
