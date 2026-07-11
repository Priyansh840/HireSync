import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active-link' : '';
  };

  // Only show for non-authenticated users (Login/Register links)
  if (user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">💼</span> HireSync
        </Link>
        
        <ul className="navbar-menu">
          <li>
            <Link to="/login" className={`navbar-link ${isActive('/login')}`}>
              Login
            </Link>
          </li>
          <li>
            <Link to="/register" className={`navbar-link ${isActive('/register')}`}>
              Register
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
