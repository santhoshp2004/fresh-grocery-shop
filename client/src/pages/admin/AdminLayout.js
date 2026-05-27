import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/admin', icon: 'bi-speedometer2', label: 'Dashboard', exact: true },
  { path: '/admin/products', icon: 'bi-box-seam', label: 'Products' },
  { path: '/admin/orders', icon: 'bi-bag', label: 'Orders' },
  { path: '/admin/users', icon: 'bi-people', label: 'Customers' },
  { path: '/admin/delivery-partners', icon: 'bi-bicycle', label: 'Delivery Partners' },
  { path: '/admin/coupons', icon: 'bi-ticket-perforated', label: 'Coupons' },
  { path: '/admin/analytics', icon: 'bi-bar-chart-line', label: 'Analytics' },
];

const AdminLayout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/');
  };

  const isActive = (path, exact) => exact ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="d-md-none position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 999 }}
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="p-4 border-bottom" style={{ borderColor: 'rgba(255,255,255,0.1) !important' }}>
          <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
            <span style={{ fontSize: '1.8rem' }}>🥦</span>
            <div>
              <div style={{ color: 'white', fontWeight: 800, fontSize: '1rem' }}>Fresh Grocery</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.7rem' }}>Admin Panel</div>
            </div>
          </Link>
        </div>

        <nav className="p-2 mt-2">
          {navItems.map(item => (
            <Link key={item.path} to={item.path}
              className={`nav-link ${isActive(item.path, item.exact) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}>
              <i className={`bi ${item.icon}`}></i>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto p-4" style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <div className="d-flex align-items-center gap-2 mb-3 p-2 rounded-3" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
              style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.2)', color: 'white' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.7rem' }}>Administrator</div>
            </div>
          </div>
          <button className="btn btn-sm w-100 rounded-pill"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
            onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content flex-grow-1">
        {/* Top Bar */}
        <div className="d-flex align-items-center justify-content-between mb-4 p-3 rounded-3"
          style={{ background: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-sm btn-outline-secondary d-md-none rounded-circle"
              style={{ width: 36, height: 36 }}
              onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="bi bi-list"></i>
            </button>
            <h5 className="fw-bold mb-0">{title}</h5>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Link to="/" className="btn btn-sm btn-outline-success rounded-pill">
              <i className="bi bi-shop me-1"></i>View Store
            </Link>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
