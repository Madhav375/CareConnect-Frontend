import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  LogOut,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <HeartPulse size={22} />
          </span>
          care<span>connect</span>
        </Link>

        <nav>
          {(!user || user.role === 'patient') && (
            <NavLink to="/doctors">Find a doctor</NavLink>
          )}
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {!user && <NavLink to="/login">Log in</NavLink>}
        </nav>

        <div className="top-actions">
          {user ? (
            <>
              <span className="user-chip">
                <UserRound size={15} />
                {user.name.split(' ')[0]}
              </span>
              <button
                className="icon-button"
                title="Log out"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link className="button button-small" to="/register">
              Get started
            </Link>
          )}
        </div>
      </header>

      <main>{children}</main>

      <footer>
        <div className="footer-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <HeartPulse size={20} />
            </span>
            care<span>connect</span>
          </Link>
          <p>Thoughtful care starts with a simple appointment.</p>
          <small>© 2026 CareConnect. All rights reserved.</small>
        </div>
      </footer>
    </>
  );
}
