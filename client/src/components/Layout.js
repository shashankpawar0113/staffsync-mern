import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  hr: { label: 'HR Admin', badge: 'bg-danger-subtle text-danger' },
  manager: { label: 'Manager', badge: 'bg-warning-subtle text-warning-emphasis' },
  employee: { label: 'Employee', badge: 'bg-info-subtle text-info-emphasis' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard', roles: ['hr', 'manager', 'employee'] },
    { to: '/employees', icon: 'bi-people', label: 'Employees', roles: ['hr'] },
    { to: '/leaves', icon: 'bi-calendar-check', label: 'Leave Requests', roles: ['hr', 'manager', 'employee'] },
    { to: '/attendance', icon: 'bi-clock-history', label: 'Attendance', roles: ['hr', 'employee'] },
    { to: '/trainings', icon: 'bi-mortarboard', label: 'Training Programs', roles: ['hr', 'manager', 'employee'] },
    { to: '/announcements', icon: 'bi-megaphone', label: 'Announcements', roles: ['hr', 'manager', 'employee'] },
    { to: '/profile', icon: 'bi-person-circle', label: 'My Profile', roles: ['hr', 'manager', 'employee'] },
  ];

  const allowedNav = navItems.filter((item) => item.roles.includes(user?.role));
  const roleMeta = ROLE_LABELS[user?.role] || { label: user?.role, badge: 'bg-secondary' };
  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="d-flex flex-column flex-lg-row min-vh-100">
      {/* Desktop Sidebar */}
      <aside className="sidebar d-none d-lg-flex flex-column p-3 flex-shrink-0">
        <div className="d-flex align-items-center gap-2 px-2 py-3 mb-3 border-bottom border-secondary border-opacity-25">
          <div className="bg-primary text-white rounded-3 p-2 d-flex align-items-center justify-content-center">
            <i className="bi bi-building-check fs-5"></i>
          </div>
          <div>
            <div className="fw-bold fs-5 lh-1 text-white">StaffSync</div>
            <small className="text-secondary">HRMS Platform</small>
          </div>
        </div>

        <nav className="nav flex-column flex-grow-1">
          {allowedNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2 mb-3 px-2">
            <div className="avatar-circle bg-primary text-white">{initials}</div>
            <div className="overflow-hidden">
              <div className="text-white fw-semibold text-truncate small">{user?.name}</div>
              <span className={`badge ${roleMeta.badge} rounded-pill`}>{roleMeta.label}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
          >
            <i className="bi bi-box-arrow-right"></i>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow-1 d-flex flex-column">
        {/* Mobile / Top Navbar */}
        <header className="navbar navbar-expand-lg bg-white border-bottom px-3 px-lg-4 py-2 sticky-top">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className="d-flex align-items-center gap-2 d-lg-none">
              <span className="fw-bold text-primary fs-5">
                <i className="bi bi-building-check me-2"></i>StaffSync
              </span>
            </div>
            <div className="d-none d-lg-block">
              <span className="text-muted small">
                Welcome back, <strong className="text-dark">{user?.name}</strong> ({user?.department})
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className={`badge ${roleMeta.badge} rounded-pill px-3 py-2`}>
                {roleMeta.label}
              </span>
              <button
                className="btn btn-outline-secondary btn-sm d-lg-none"
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target="#mobileSidebar"
              >
                <i className="bi bi-list fs-5"></i>
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Offcanvas Sidebar */}
        <div
          className="offcanvas offcanvas-start bg-dark text-white d-lg-none"
          tabIndex="-1"
          id="mobileSidebar"
        >
          <div className="offcanvas-header border-bottom border-secondary border-opacity-25">
            <h5 className="offcanvas-title fw-bold">StaffSync HRMS</h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              data-bs-dismiss="offcanvas"
            ></button>
          </div>
          <div className="offcanvas-body d-flex flex-column">
            <nav className="nav flex-column flex-grow-1">
              {allowedNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-bs-dismiss="offcanvas"
                  className={({ isActive }) =>
                    `nav-link text-white mb-1 rounded ${isActive ? 'bg-primary' : ''}`
                  }
                >
                  <i className={`bi ${item.icon} me-2`}></i>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <button onClick={handleLogout} className="btn btn-outline-light w-100 mt-3">
              <i className="bi bi-box-arrow-right me-2"></i>Sign Out
            </button>
          </div>
        </div>

        <main className="p-3 p-lg-4 flex-grow-1">{children}</main>
      </div>
    </div>
  );
}
