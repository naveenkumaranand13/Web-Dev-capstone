import { useEffect, useState } from 'react';
import { Calendar, MapPin, QrCode } from 'lucide-react';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/my-bookings')
      .then((res) => setBookings(res.data.bookings))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your seats?')) return;
    try {
      const res = await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: res.data.booking.status } : b))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 20px 60px' }}>
      <h1 style={{ marginBottom: 8 }}>My Tickets</h1>
      <p style={{ color: '#94a3b8', marginBottom: 28 }}>
        View your confirmed e-tickets, QR codes, and booking history.
      </p>

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading your bookings...</p>
      ) : bookings.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>You have no bookings yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          {bookings.map((b) => (
            <div key={b._id} className="ticket-card">
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      background:
                        b.status === 'confirmed'
                          ? 'rgba(34,197,94,0.15)'
                          : 'rgba(239,68,68,0.15)',
                      color: b.status === 'confirmed' ? '#4ade80' : '#f87171',
                    }}
                  >
                    {b.status.toUpperCase()}
                  </span>
                  {b.checkedIn && (
                    <span style={{ color: '#38bdf8', fontSize: '0.82rem', fontWeight: 700 }}>
                      ✓ Checked In
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.2rem', marginBottom: 6 }}>
                  {b.event?.title || 'Event'}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={14} />
                    {b.event?.date
                      ? new Date(b.event.date).toLocaleDateString('en-IN')
                      : ''}{' '}
                    • {b.event?.time}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} /> {b.event?.venue}, {b.event?.city}
                  </span>
                </p>

                <p style={{ marginTop: 12, fontSize: '0.92rem' }}>
                  Tier: <strong>{b.tierName}</strong> • Seats:{' '}
                  <strong>{b.seats.join(', ')}</strong> • Total:{' '}
                  <strong>₹{b.totalAmount}</strong>
                </p>

                {b.status === 'confirmed' && (
                  <button
                    className="btn btn-danger"
                    style={{ marginTop: 14 }}
                    onClick={() => handleCancel(b._id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>

              <div
                style={{
                  background: '#111625',
                  border: '1px dashed var(--border-color)',
                  borderRadius: 12,
                  padding: 16,
                  textAlign: 'center',
                  minWidth: 170,
                }}
              >
                <QrCode size={72} color="#f8fafc" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>E-TICKET CODE</div>
                <div style={{ fontWeight: 800, letterSpacing: 1.5, color: '#f84464' }}>
                  {b.ticketCode}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
