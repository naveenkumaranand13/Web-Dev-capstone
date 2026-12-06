import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Heart, MapPin, Star, Ticket } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleWishlist } = useAuth();

  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState('Gold');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingErr, setBookingErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [evRes, revRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/reviews/${id}`),
        ]);
        setEvent(evRes.data.event);
        setReviews(revRes.data.reviews);
        if (evRes.data.event.tiers.length > 0) {
          setSelectedTier(evRes.data.event.tiers[0].name);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 20px', color: '#94a3b8' }}>
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <h2>Event not found</h2>
      </div>
    );
  }

  const activeTier = event.tiers.find((t) => t.name === selectedTier) || event.tiers[0];
  const seatCount = Math.min(activeTier.totalSeats, 24);
  const seatLabels = Array.from({ length: seatCount }, (_, idx) => {
    const row = String.fromCharCode(65 + Math.floor(idx / 8));
    const col = (idx % 8) + 1;
    return `${activeTier.name}-${row}${col}`;
  });

  const toggleSeat = (seatId) => {
    if (event.bookedSeats.includes(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleBook = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (selectedSeats.length === 0) {
      setBookingErr('Please select at least one seat.');
      return;
    }
    setBookingErr('');
    setBookingMsg('');
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        eventId: event._id,
        tierName: activeTier.name,
        seats: selectedSeats,
      });
      setBookingMsg(`Booking confirmed! Ticket Code: ${res.data.booking.ticketCode}`);
      setEvent((prev) => ({
        ...prev,
        bookedSeats: [...prev.bookedSeats, ...selectedSeats],
        tiers: prev.tiers.map((t) =>
          t.name === activeTier.name
            ? { ...t, availableSeats: t.availableSeats - selectedSeats.length }
            : t
        ),
      }));
      setSelectedSeats([]);
    } catch (err) {
      setBookingErr(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post(`/reviews/${event._id}`, { rating, comment });
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== res.data.review._id);
        return [res.data.review, ...filtered];
      });
      setEvent((prev) => ({
        ...prev,
        averageRating: res.data.averageRating,
        reviewCount: res.data.reviewCount,
      }));
      setComment('');
      setReviewMsg('Review saved!');
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Could not save review');
    }
  };

  const isWishlisted = user?.wishlist?.some(
    (item) => (typeof item === 'string' ? item : item._id) === event._id
  );

  return (
    <div className="container" style={{ padding: '32px 20px 60px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
          marginBottom: 40,
        }}
      >
        <div>
          <img
            src={event.posterUrl}
            alt={event.title}
            style={{
              width: '100%',
              height: 380,
              objectFit: 'cover',
              borderRadius: 16,
              border: '1px solid var(--border-color)',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                background: 'rgba(248,68,100,0.15)',
                color: '#f84464',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              {event.category}
            </span>
            {user && (
              <button
                className="btn btn-secondary"
                onClick={() => toggleWishlist(event._id)}
              >
                <Heart
                  size={16}
                  fill={isWishlisted ? '#f84464' : 'none'}
                  color={isWishlisted ? '#f84464' : '#94a3b8'}
                />
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </button>
            )}
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{event.title}</h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, color: '#94a3b8' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={16} />
              {new Date(event.date).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Clock size={16} /> {event.time} ({event.duration})
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} /> {event.venue}, {event.city}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fbbf24' }}>
              <Star size={16} fill="#fbbf24" /> {event.averageRating || 'New'} ({event.reviewCount} reviews)
            </span>
          </div>

          <p style={{ color: '#cbd5e1', lineHeight: 1.7 }}>{event.description}</p>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Language: <strong>{event.language}</strong>
          </p>
        </div>
      </div>

      {/* Interactive Seat Map & Booking */}
      <section
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 16,
          padding: 24,
          marginBottom: 40,
        }}
      >
        <h2 style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Ticket size={22} color="#f84464" /> Select Tier &amp; Seats
        </h2>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          {event.tiers.map((tier) => (
            <button
              key={tier.name}
              className={`pill ${selectedTier === tier.name ? 'active' : ''}`}
              onClick={() => {
                setSelectedTier(tier.name);
                setSelectedSeats([]);
              }}
            >
              {tier.name} — ₹{tier.price} ({tier.availableSeats} left)
            </button>
          ))}
        </div>

        <div
          style={{
            textAlign: 'center',
            padding: '8px',
            background: '#111625',
            borderRadius: 6,
            color: '#94a3b8',
            fontSize: '0.8rem',
            letterSpacing: 2,
            marginBottom: 12,
          }}
        >
          STAGE / SCREEN THIS WAY
        </div>

        <div className="seat-grid">
          {seatLabels.map((seatId) => {
            const isBooked = event.bookedSeats.includes(seatId);
            const isSelected = selectedSeats.includes(seatId);
            return (
              <button
                key={seatId}
                type="button"
                disabled={isBooked}
                onClick={() => toggleSeat(seatId)}
                className={`seat ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
              >
                {seatId.split('-')[1]}
              </button>
            );
          })}
        </div>

        {bookingErr && <div className="alert-error">{bookingErr}</div>}
        {bookingMsg && <div className="alert-success">{bookingMsg}</div>}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 18,
            paddingTop: 18,
            borderTop: '1px solid var(--border-color)',
          }}
        >
          <div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
              Selected: <strong>{selectedSeats.length}</strong> seat(s){' '}
              {selectedSeats.length > 0 && `(${selectedSeats.join(', ')})`}
            </p>
            <p style={{ fontSize: '1.35rem', fontWeight: 800 }}>
              Total: ₹{selectedSeats.length * activeTier.price}
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleBook}
            disabled={submitting || selectedSeats.length === 0}
          >
            {submitting ? 'Confirming...' : 'Confirm & Pay'}
          </button>
        </div>
      </section>

      {/* Reviews Section */}
      <section>
        <h2 style={{ marginBottom: 16 }}>Audience Reviews</h2>
        <form
          onSubmit={handleReviewSubmit}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 12,
            padding: 18,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ maxWidth: 160 }}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Star{r > 1 ? 's' : ''}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="input"
              style={{ flex: 1 }}
              placeholder="Share your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              Post Review
            </button>
          </div>
          {reviewMsg && <p style={{ color: '#86efac', fontSize: '0.88rem' }}>{reviewMsg}</p>}
        </form>

        <div style={{ display: 'grid', gap: 12 }}>
          {reviews.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>{rev.user?.name || 'Attendee'}</strong>
                  <span style={{ color: '#fbbf24', fontWeight: 700 }}>★ {rev.rating}/5</span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.92rem' }}>{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
