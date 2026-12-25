import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import config from './config';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResourceList from './pages/ResourceList';

function Shell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const logged = Boolean(localStorage.getItem('token'));

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (location.pathname === '/login') {
    return children;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-dot" />
          {config.appName}
        </div>
        <nav className="nav">
          {logged && (
            <>
              <Link className={location.pathname === '/dashboard' ? 'nav-link active' : 'nav-link'} to="/dashboard">
                Dashboard
              </Link>
              <Link
                className={location.pathname === config.resource.route ? 'nav-link active' : 'nav-link'}
                to={config.resource.route}
              >
                {config.resource.label}
              </Link>
              <button className="nav-link logout" onClick={logout}>Sair</button>
            </>
          )}
        </nav>
        <div className="sidebar-footer">{config.tagline}</div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

function RequireAuth({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path={config.resource.route} element={<RequireAuth><ResourceList /></RequireAuth>} />
          <Route path="*" element={<Navigate to={localStorage.getItem('token') ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  );
}
