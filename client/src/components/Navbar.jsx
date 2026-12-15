import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { group: 'Main', items: [
    { to: '/dashboard',  icon: 'bi-grid-1x2-fill',     label: 'Dashboard'  },
    { to: '/scanner',    icon: 'bi-camera-video-fill', label: 'Scanner'    },
  ]},
  { group: 'Subscribers', items: [
    { to: '/customers',  icon: 'bi-people-fill',        label: 'Customers'  },
    { to: '/attendance', icon: 'bi-check2-square',      label: 'Attendance' },
    { to: '/leaves',     icon: 'bi-calendar-x-fill',    label: 'Leave'      },
  ]},
  { group: 'Operations', items: [
    { to: '/menu',       icon: 'bi-journal-richtext',   label: 'Menu'       },
    { to: '/payments',   icon: 'bi-credit-card-fill',   label: 'Payments'   },
  ]},
];

// Avatar initials colours cycle
const AVATAR_COLORS = ['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981','#ef4444','#06b6d4'];

export { AVATAR_COLORS };

export default function Sidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <aside className="sidebar">
      {/* ── Brand ── */}
      <Link to="/scanner" className="sidebar-brand">
        <div className="sidebar-brand-logo">
          <img
            src="https://images.unsplash.com/photo-1567521464027-f127ff144326?w=80&q=80"
            alt="Mess"
            onError={(e) => { e.target.style.display='none'; e.target.parentNode.innerHTML = '<i class="bi bi-cup-hot" style="color:#fff;font-size:20px"></i>'; }}
          />
        </div>
        <div>
          <div className="sidebar-brand-text">{user?.messName || user?.name || 'DineSync'}</div>
          <div className="sidebar-brand-sub">Mess Management System</div>
        </div>
      </Link>

      {/* ── Nav groups ── */}
      {NAV_ITEMS.map((group) => (
        <div key={group.group} className="sidebar-section">
          <div className="sidebar-section-label">{group.group}</div>
          {group.items.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`sidebar-link${pathname === to || pathname.startsWith(to + '/') ? ' active' : ''}`}
            >
              <i className={`bi ${icon}`} />
              {label}
            </Link>
          ))}
        </div>
      ))}

      <div className="sidebar-divider mt-auto" />

      {/* ── Bottom info ── */}
      <div className="sidebar-section pb-3">
        <Link
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 8px 4px',
            textDecoration: 'none',
            borderRadius: 8,
          }}
        >
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <i className="bi bi-person-fill" style={{ color: '#fff', fontSize: 14 }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Owner'}</div>
            <div style={{ fontSize: 11, color: '#475569', textTransform: 'capitalize' }}>{user?.role === 'admin' ? 'Owner' : (user?.role || 'Owner')}</div>
          </div>
          <i className="bi bi-chevron-right" style={{ color: '#64748b', fontSize: 12 }} />
        </Link>
      </div>
    </aside>
  );
}
