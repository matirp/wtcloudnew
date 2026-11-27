import { useEffect, useState } from 'react';
import { Row, Col, Spinner, Badge } from 'react-bootstrap';
import { customerAPI } from '../../api/customers';
import { attendanceAPI } from '../../api/attendance';
import { noticeAPI } from '../../api/notices';
import { menuAPI } from '../../api/menu';
import { todayStr, MEAL_SLOTS } from '../../utils/slot';

const PRIORITY_VARIANT = { normal: 'secondary', important: 'warning', urgent: 'danger' };
const PRIORITY_ICON    = { normal: 'bi-info-circle', important: 'bi-exclamation-triangle', urgent: 'bi-exclamation-octagon' };

// Real food images from Unsplash (free, no API key)
const MEAL_IMAGES = {
  Breakfast: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&q=80',
  Lunch:     'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
  Dinner:    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80',
};

const SLOT_STYLE = {
  Breakfast: { bg: '#fffbeb', color: '#b45309', icon: 'bi-brightness-high' },
  Lunch:     { bg: '#eff6ff', color: '#1d4ed8', icon: 'bi-sun'             },
  Dinner:    { bg: '#f5f3ff', color: '#6d28d9', icon: 'bi-moon-stars'      },
};

const STAT_DEFS = (stats, todayCount) => [
  { label: 'Active Subscribers', value: stats?.active   ?? '—', icon: 'bi-people-fill',        bg: '#eff6ff', color: '#3b82f6' },
  { label: 'Expired Subs',        value: stats?.expired  ?? '—', icon: 'bi-calendar-x-fill',    bg: '#fef2f2', color: '#ef4444' },
  { label: 'Low Meals (≤5)',      value: stats?.lowMeals ?? '—', icon: 'bi-exclamation-circle',  bg: '#fffbeb', color: '#f59e0b' },
  { label: 'Pending Payments',    value: stats?.pending  ?? '—', icon: 'bi-wallet2',             bg: '#fdf4ff', color: '#a855f7' },
  { label: 'Faces Enrolled',      value: stats?.enrolled ?? '—', icon: 'bi-person-bounding-box', bg: '#f0fdf4', color: '#22c55e' },
  { label: "Today's Check-ins",   value: todayCount,              icon: 'bi-check-circle-fill',   bg: '#eff6ff', color: '#3b82f6' },
];

export default function Dashboard() {
  const [stats,    setStats]    = useState(null);
  const [todayLog, setTodayLog] = useState([]);
  const [notices,  setNotices]  = useState([]);
  const [menu,     setMenu]     = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      customerAPI.stats(),
      attendanceAPI.all({ date: todayStr() }),
      noticeAPI.list(),
      menuAPI.get(),
    ]).then(([sRes, aRes, nRes, mRes]) => {
      setStats(sRes.data);
      setTodayLog(aRes.data);
      setNotices(nRes.data);
      setMenu(mRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="d-flex align-items-center justify-content-center" style={{ height: 300 }}>
      <Spinner variant="primary" />
    </div>
  );

  const perSlot = MEAL_SLOTS.map((slot) => ({
    slot,
    count: todayLog.filter((l) => l.mealSlot === slot).length,
  }));

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      {/* ── Hero banner ── */}
      <div className="dashboard-hero mb-4">
        <img
          src="https://images.unsplash.com/photo-1567521464027-f127ff144326?w=1200&q=80"
          alt="College mess"
        />
        <div className="dashboard-hero-content">
          <h1>{greeting}, Admin</h1>
          <p>{dateStr}</p>
          <p style={{ fontSize: 13, opacity: .75, marginTop: 4 }}>
            {todayLog.length} check-in{todayLog.length !== 1 ? 's' : ''} today &nbsp;·&nbsp;
            {stats?.active ?? 0} active subscribers
          </p>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <Row className="g-3 mb-4">
        {STAT_DEFS(stats, todayLog.length).map((s) => (
          <Col key={s.label} sm={6} xl={2}>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`bi ${s.icon}`} />
              </div>
              <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          </Col>
        ))}
      </Row>

      <Row className="g-3">
        {/* ── Today's check-ins ── */}
        <Col lg={4}>
          <div className="app-card h-100">
            <div className="app-card-header">
              <h5><i className="bi bi-check2-all me-2 text-primary" />Today's Check-ins</h5>
              <span className="text-muted small">{todayStr()}</span>
            </div>
            <div className="app-card-body">
              <Row className="g-2 mb-3">
                {perSlot.map((s) => {
                  const style = SLOT_STYLE[s.slot];
                  return (
                    <Col key={s.slot} xs={4}>
                      <div className="rounded-3 text-center p-2" style={{ background: style.bg }}>
                        <i className={`bi ${style.icon}`} style={{ color: style.color, fontSize: 20 }} />
                        <div style={{ color: style.color, fontWeight: 700, fontSize: 24 }}>{s.count}</div>
                        <div style={{ color: style.color, fontSize: 11, fontWeight: 600 }}>{s.slot}</div>
                      </div>
                    </Col>
                  );
                })}
              </Row>
              {todayLog.length > 0 ? (
                <>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', color: '#94a3b8', marginBottom: 8 }}>Recent</div>
                  {todayLog.slice(0, 6).map((l) => {
                    const style = SLOT_STYLE[l.mealSlot];
                    const initials = l.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                    return (
                      <div key={l._id} className="d-flex align-items-center gap-2 py-2" style={{ borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: style.bg, color: style.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                          {initials}
                        </div>
                        <span style={{ flex: 1, fontWeight: 500 }}>{l.name}</span>
                        <span className="badge" style={{ background: style.bg, color: style.color, borderRadius: 6 }}>{l.mealSlot}</span>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="empty-state" style={{ padding: '24px 0' }}>
                  <i className="bi bi-inbox" style={{ fontSize: 36 }} />
                  <p>No check-ins yet today</p>
                </div>
              )}
            </div>
          </div>
        </Col>

        {/* ── Today's menu with food images ── */}
        <Col lg={4}>
          <div className="app-card h-100">
            <div className="app-card-header">
              <h5><i className="bi bi-journal-text me-2 text-primary" />Today's Menu</h5>
            </div>
            <div className="app-card-body p-0">
              {['Breakfast', 'Lunch', 'Dinner'].map((meal) => {
                const key   = meal.toLowerCase();
                const style = SLOT_STYLE[meal];
                const items = menu?.[key];
                return (
                  <div key={meal} style={{ display: 'flex', gap: 12, padding: '12px 16px', borderBottom: '1px solid #f1f5f9', alignItems: 'center' }}>
                    <img
                      src={MEAL_IMAGES[meal]}
                      alt={meal}
                      style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12, color: style.color, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 2 }}>
                        <i className={`bi ${style.icon} me-1`} />{meal}
                      </div>
                      <div style={{ fontSize: 13, color: '#374151' }}>
                        {items || <span className="text-muted fst-italic">Not set yet</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Col>

        {/* ── Notices ── */}
        <Col lg={4}>
          <div className="app-card h-100">
            <div className="app-card-header">
              <h5><i className="bi bi-megaphone me-2 text-primary" />Notices</h5>
              <Badge bg="secondary" style={{ borderRadius: 6 }}>{notices.length}</Badge>
            </div>
            <div className="app-card-body" style={{ maxHeight: 380, overflowY: 'auto' }}>
              {notices.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 0' }}>
                  <i className="bi bi-megaphone" style={{ fontSize: 36 }} />
                  <p>No active notices</p>
                </div>
              ) : notices.map((n) => {
                const v = PRIORITY_VARIANT[n.priority];
                return (
                  <div key={n._id} className={`alert alert-${v} py-2 px-3 mb-2`} style={{ borderRadius: 10 }}>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <i className={`bi ${PRIORITY_ICON[n.priority]}`} />
                      <strong style={{ fontSize: 13 }}>{n.title}</strong>
                    </div>
                    <div style={{ fontSize: 12 }}>{n.body}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </Col>
      </Row>
    </>
  );
}
