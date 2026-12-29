import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#16121f" stroke="#eab308" strokeWidth="1.5" />
              <circle cx="18" cy="18" r="12.5" fill="none" stroke="#a855f7" strokeWidth="1.1" strokeOpacity="0.65" />
              <path
                d="M9 23.5L7 13.5L13.2 17.5L18 9.5L22.8 17.5L29 13.5L27 23.5Z"
                fill="#eab308"
                stroke="#f59e0b"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <rect x="9.5" y="25.2" width="17" height="2.8" rx="1.4" fill="#c084fc" />
            </svg>
            <span>Empire Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/empires/">Empires</NavLink>
            <NavLink to="/connections/">Connections</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Empire Index &middot; Open-data global atlas of 100 world empires &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/empires/">Empires</Link>
            <Link to="/connections/">Connections</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
