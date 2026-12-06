import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Star, Search } from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = ['All', 'Movies', 'Concerts', 'Comedy', 'Sports', 'Theatre', 'Workshops'];
const CITIES = ['All', 'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune'];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [sort, setSort] = useState('date');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get('/events', {
          params: { q: search, category, city, sort },
        });
        setEvents(res.data.events);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchEvents, 250);
    return () => clearTimeout(timer);
  }, [search, category, city, sort]);

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">Discover what’s happening</div>
          <h1>
            Book live events, <span className="highlight">made simple.</span>
          </h1>
          <p>
            Discover concerts, IMAX screenings, stand-up comedy, sports, and workshops
            happening across India.
          </p>

          <div className="filter-bar">
            <div style={{ position: 'relative' }}>
              <Search
                size={18}
                color="#94a3b8"
                style={{ position: 'absolute', left: 12, top: 12 }}
              />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="Search events, venues, or artists..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities' : c}
                </option>
              ))}
            </select>

            <select
              className="select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="date">Sort by Upcoming Date</option>
              <option value="rating">Sort by Top Rated</option>
            </select>
          </div>
        </div>
      </section>

      <main className="container">
        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ color: '#94a3b8', padding: '40px 0' }}>Loading events...</p>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
            <h3>No events match your filters</h3>
            <p>Try clearing your search or selecting another city/category.</p>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((ev) => {
              const minPrice = Math.min(...ev.tiers.map((t) => t.price));
              return (
                <Link to={`/events/${ev._id}`} key={ev._id} className="event-card">
                  <div className="event-poster">
                    <img src={ev.posterUrl} alt={ev.title} />
                    <span className="badge">{ev.category}</span>
                    <span className="rating-badge">
                      <Star size={13} fill="#fbbf24" /> {ev.averageRating || 'New'}
                    </span>
                  </div>
                  <div className="event-body">
                    <h3 className="event-title">{ev.title}</h3>
                    <div className="event-meta">
                      <Calendar size={14} />
                      {new Date(ev.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      • {ev.time}
                    </div>
                    <div className="event-meta">
                      <MapPin size={14} /> {ev.venue}, {ev.city}
                    </div>
                    <div className="event-footer">
                      <span className="price-tag">From ₹{minPrice}</span>
                      <span className="btn btn-primary" style={{ padding: '6px 12px' }}>
                        Book Now
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
