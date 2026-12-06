import { useEffect, useState } from 'react';
import { Plus, Trash2, Users, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Concerts',
  city: 'Mumbai',
  venue: '',
  date: '',
  time: '07:00 PM',
  posterUrl:
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=800&q=80',
  vipPrice: 2000,
  vipSeats: 16,
  goldPrice: 1200,
  goldSeats: 24,
  silverPrice: 600,
  silverSeats: 32,
};

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [attendeesData, setAttendeesData] = useState(null);

  const loadEvents = async () => {
    try {
      const res = await api.get('/events/organizer/my-events');
      setEvents(res.data.events);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/events', {
        title: form.title,
        description: form.description,
        category: form.category,
        city: form.city,
        venue: form.venue,
        date: form.date,
        time: form.time,
        posterUrl: form.posterUrl,
        tiers: [
          { name: 'VIP', price: Number(form.vipPrice), totalSeats: Number(form.vipSeats) },
          { name: 'Gold', price: Number(form.goldPrice), totalSeats: Number(form.goldSeats) },
          { name: 'Silver', price: Number(form.silverPrice), totalSeats: Number(form.silverSeats) },
        ],
      });
      setForm(INITIAL_FORM);
      setShowForm(false);
      loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      setEvents((prev) => prev.filter((e) => e._id !== id));
      if (attendeesData?.event?._id === id) setAttendeesData(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const viewAttendees = async (eventId) => {
    try {
      const res = await api.get(`/bookings/event/${eventId}/attendees`);
      setAttendeesData(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load attendees');
    }
  };

  const toggleCheckIn = async (bookingId) => {
    try {
      const res = await api.patch(`/bookings/${bookingId}/check-in`);
      setAttendeesData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b._id === bookingId ? res.data.booking : b
        ),
      }));
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in update failed');
    }
  };

  const totalRevenue = events.reduce((sum, e) => sum + (e.stats?.revenue || 0), 0);
  const totalTickets = events.reduce((sum, e) => sum + (e.stats?.ticketsSold || 0), 0);

  return (
    <div className="container" style={{ padding: '36px 20px 60px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div>
          <h1>Organizer Dashboard</h1>
          <p style={{ color: '#94a3b8' }}>
            Create events, track ticket sales, and manage attendee check-ins.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> {showForm ? 'Close Form' : 'Create Event'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <h3>TOTAL EVENTS</h3>
          <p>{events.length}</p>
        </div>
        <div className="stat-box">
          <h3>TICKETS SOLD</h3>
          <p>{totalTickets}</p>
        </div>
        <div className="stat-box">
          <h3>TOTAL REVENUE</h3>
          <p>₹{totalRevenue.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 14,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <h2 style={{ marginBottom: 16 }}>Publish New Event</h2>
          {error && <div className="alert-error">{error}</div>}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            <div className="form-group">
              <label>Event Title</label>
              <input
                className="input"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {['Movies', 'Concerts', 'Comedy', 'Sports', 'Theatre', 'Workshops'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <input
                className="input"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Venue</label>
              <input
                className="input"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                className="input"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                className="input"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div className="form-group">
              <label>VIP Price (₹)</label>
              <input
                type="number"
                className="input"
                value={form.vipPrice}
                onChange={(e) => setForm({ ...form, vipPrice: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>VIP Seats</label>
              <input
                type="number"
                className="input"
                value={form.vipSeats}
                onChange={(e) => setForm({ ...form, vipSeats: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Gold Price (₹)</label>
              <input
                type="number"
                className="input"
                value={form.goldPrice}
                onChange={(e) => setForm({ ...form, goldPrice: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Gold Seats</label>
              <input
                type="number"
                className="input"
                value={form.goldSeats}
                onChange={(e) => setForm({ ...form, goldSeats: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Silver Price (₹)</label>
              <input
                type="number"
                className="input"
                value={form.silverPrice}
                onChange={(e) => setForm({ ...form, silverPrice: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Silver Seats</label>
              <input
                type="number"
                className="input"
                value={form.silverSeats}
                onChange={(e) => setForm({ ...form, silverSeats: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Publish Event
          </button>
        </form>
      )}

      <div style={{ display: 'grid', gap: 16 }}>
        {events.map((ev) => (
          <div key={ev._id} className="ticket-card">
            <div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{ev.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                {ev.category} • {ev.venue}, {ev.city} •{' '}
                {new Date(ev.date).toLocaleDateString('en-IN')}
              </p>
              <p style={{ marginTop: 8, fontSize: '0.9rem' }}>
                Sold: <strong>{ev.stats?.ticketsSold || 0}</strong> • Revenue:{' '}
                <strong>₹{(ev.stats?.revenue || 0).toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                className="btn btn-secondary"
                onClick={() => viewAttendees(ev._id)}
              >
                <Users size={16} /> Attendees
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(ev._id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {attendeesData && (
        <section
          style={{
            marginTop: 32,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 14,
            padding: 24,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <h2>Attendees — {attendeesData.event.title}</h2>
            <button
              className="btn btn-secondary"
              onClick={() => setAttendeesData(null)}
            >
              Close
            </button>
          </div>

          {attendeesData.bookings.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No bookings for this event yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {attendeesData.bookings.map((b) => (
                <div
                  key={b._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    padding: 12,
                    background: 'var(--bg-secondary)',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <strong>{b.user?.name}</strong> ({b.user?.email})
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                      Code: <strong>{b.ticketCode}</strong> • {b.tierName} (
                      {b.seats.join(', ')}) • {b.status.toUpperCase()}
                    </div>
                  </div>

                  {b.status === 'confirmed' && (
                    <button
                      className={`btn ${b.checkedIn ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleCheckIn(b._id)}
                    >
                      <CheckCircle2 size={16} />
                      {b.checkedIn ? 'Checked In' : 'Mark Check-In'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
