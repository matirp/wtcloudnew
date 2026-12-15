import { Card, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div className="animate-fade-up">
      <div className="page-header mb-4">
        <h2>Profile</h2>
        <p>Account details and session settings</p>
      </div>

      <Card className="app-card border-0" style={{ maxWidth: 520 }}>
        <Card.Body className="p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'linear-gradient(135deg,#3b82f6,#6366f1)',
                color: '#fff',
                fontSize: 24,
              }}
            >
              <i className="bi bi-person-fill" />
            </div>
            <div>
              <h5 className="fw-bold mb-1">{user?.name || 'Owner'}</h5>
              <Badge bg="primary" className="text-capitalize">
                {user?.role === 'admin' ? 'Owner' : (user?.role || 'Owner')}
              </Badge>
            </div>
          </div>

          <div className="border-top pt-3 mb-4">
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Mess Name</span>
              <span className="fw-semibold small">{user?.messName || user?.name || 'DineSync'}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Email</span>
              <span className="fw-semibold small">{user?.email || '—'}</span>
            </div>
            <div className="d-flex justify-content-between py-2">
              <span className="text-muted small">Role</span>
              <span className="fw-semibold small text-capitalize">
                {user?.role === 'admin' ? 'Owner' : (user?.role || 'Owner')}
              </span>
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
