import { Link, NavLink, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const linkClassName = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-white text-slate-950' : 'text-slate-200 hover:bg-white/10'
  }`;

const Layout = ({ children }) => {
  const { isAuthenticated, logout, user } = useAuth();
  const location = useLocation();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-mesh opacity-80" />
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-signal text-lg font-extrabold text-white">
            FA
          </div>
          <div>
            <p className="font-display text-xl font-bold tracking-tight text-white">FraudAlert</p>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Threat Triage Console</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" className={linkClassName}>
            Detect
          </NavLink>
          <NavLink to="/dashboard" className={linkClassName}>
            Dashboard
          </NavLink>
          <NavLink to="/report" className={linkClassName}>
            Report
          </NavLink>
          <NavLink to="/auth" className={linkClassName}>
            {isAuthenticated ? 'Account' : 'Login'}
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{user?.role}</p>
              </div>
              <button type="button" onClick={logout} className="button-secondary">
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" state={{ from: location.pathname }} className="button-primary">
              Get Started
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
};

export default Layout;
