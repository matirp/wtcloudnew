import { useEffect, useState } from 'react';
import { menuAPI } from '../../api/menu';
import { todayStr } from '../../utils/slot';

const MEALS = [
  { key: 'breakfast', label: 'Breakfast', icon: 'bi-brightness-high', bg: '#fffbeb', color: '#b45309', time: '7:30 – 9:30 AM',
    img: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&q=80' },
  { key: 'lunch',     label: 'Lunch',     icon: 'bi-sun',             bg: '#eff6ff', color: '#1d4ed8', time: '12:30 – 2:30 PM',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'  },
  { key: 'dinner',    label: 'Dinner',    icon: 'bi-moon-stars',      bg: '#f5f3ff', color: '#6d28d9', time: '7:00 – 9:00 PM',
    img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80'  },
];

export default function MenuBoard() {
  const [menu,       setMenu]       = useState({ date: todayStr(), breakfast: '', lunch: '', dinner: '' });
  const [week,       setWeek]       = useState([]);
  const [editingDay, setEditingDay] = useState(null);
  const [form,       setForm]       = useState({ breakfast: '', lunch: '', dinner: '' });
  const [msg,        setMsg]        = useState('');
  const [saving,     setSaving]     = useState(false);

  const load = async () => {
    const [mRes, wRes] = await Promise.all([menuAPI.get(), menuAPI.week()]);
    setMenu(mRes.data);
    setWeek(wRes.data);
  };

  useEffect(() => { load(); }, []);

  const startEdit = (day) => {
    setEditingDay(day.date);
    setForm({
      breakfast: day.breakfast || '',
      lunch:     day.lunch     || '',
      dinner:    day.dinner    || '',
    });
  };

  const saveDay = async (date) => {
    setSaving(true);
    try {
      await menuAPI.save({ ...form, date });
      setEditingDay(null);
      setMsg('Menu saved for ' + date + '.');
      setTimeout(() => setMsg(''), 2500);
      load();
    } catch (err) {
      setMsg('Save failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-header d-flex align-items-center justify-content-between">
        <div>
          <h2>Meal Menu</h2>
          <p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
      </div>

      {msg && (
        <div className="alert d-flex align-items-center gap-2 mb-3" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, color: '#15803d' }}>
          <i className="bi bi-check-circle-fill" /> {msg}
        </div>
      )}

      {/* Today */}
      <div className="app-card mb-4">
        <div className="app-card-header">
          <h5><i className="bi bi-journal-check me-2 text-primary" />Today's Menu</h5>
        </div>
        <div className="app-card-body">
          <div className="row g-3">
            {MEALS.map((m) => (
              <div key={m.key} className="col-md-4">
                <div className="meal-card card-hover h-100">
                  <img
                    src={m.img}
                    alt={m.label}
                    className="meal-card-img"
                    onError={(e) => { e.target.style.display='none'; }}
                  />
                  <div className="meal-card-body">
                    <div className="meal-card-label d-flex align-items-center gap-1" style={{ color: m.color }}>
                      <i className={`bi ${m.icon}`} />{m.label}
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: '#94a3b8', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>{m.time}</span>
                    </div>
                    <div className="meal-card-items">
                      {menu[m.key] || <span className="text-muted fst-italic">Not set</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Days */}
      <div className="app-card">
        <div className="app-card-header">
          <h5><i className="bi bi-calendar-week me-2 text-primary" />Upcoming Days</h5>
        </div>
        <div className="table-responsive">
          <table className="table app-table mb-0">
            <thead>
              <tr>
                <th>Day</th>
                <th><i className="bi bi-brightness-high me-1" />Breakfast</th>
                <th><i className="bi bi-sun me-1" />Lunch</th>
                <th><i className="bi bi-moon-stars me-1" />Dinner</th>
                <th style={{ width: 130 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {week.map((d) => {
                const isToday = d.date === todayStr();
                const isEditing = editingDay === d.date;
                return (
                  <tr key={d.date} style={isToday ? { background: '#eff6ff' } : {}}>
                    <td>
                      <span style={{ fontWeight: isToday ? 700 : 500 }}>
                        {new Date(d.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      {isToday && <span className="badge ms-2" style={{ background: '#3b82f6', color: '#fff', borderRadius: 6, fontSize: 11 }}>Today</span>}
                    </td>
                    {isEditing ? (
                      <>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Breakfast items…"
                            value={form.breakfast}
                            onChange={(e) => setForm({ ...form, breakfast: e.target.value })}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Lunch items…"
                            value={form.lunch}
                            onChange={(e) => setForm({ ...form, lunch: e.target.value })}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Dinner items…"
                            value={form.dinner}
                            onChange={(e) => setForm({ ...form, dinner: e.target.value })}
                          />
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              disabled={saving}
                              onClick={() => saveDay(d.date)}
                            >
                              {saving ? '…' : 'Save'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => setEditingDay(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontSize: 13 }}>{d.breakfast || <span className="text-muted">—</span>}</td>
                        <td style={{ fontSize: 13 }}>{d.lunch     || <span className="text-muted">—</span>}</td>
                        <td style={{ fontSize: 13 }}>{d.dinner    || <span className="text-muted">—</span>}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => startEdit(d)}
                          >
                            <i className="bi bi-pencil me-1" />Set
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
