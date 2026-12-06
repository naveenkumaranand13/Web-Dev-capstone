import { Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, LayoutDashboard, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <Ticket size={26} color="#f84464" />
          Show<span>Sphere</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">
            Explore
          </Link>

          {user ? (
            <>
              <Link to="/my-bookings" className="nav-link">
                My Tickets
              </Link>
              {user.role === 'organizer' && (
                <Link to="/organizer" className="nav-link">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <LayoutDashboard size={16} /> Organizer
                  </span>
                </Link>
              )}
              <span
                className="nav-link"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <User size={15} /> {user.name.split(' ')[0]}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
