import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/delivery-partner/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { path: '/delivery-partner/available', icon: 'bi-bell', label: 'Available Orders' },
  { path: '/delivery-partner/active', icon: 'bi-truck', label: 'Active Delivery' },
  { path: '/delivery-partner/completed', icon: 'bi-check-circle', label: 'Completed' },
  { path: '/delivery-partner/earnings', icon: 'bi-currency-rupee', label: 'Earnings & Tips' },
  { path: '/delivery-partner/profile', icon: 'bi-person', label: 'Profile' },
];

const DeliveryLayout = ({ children, title }) => {
  const { partner, logout } = useDeliveryPartner();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/delivery-partner/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="d-md-none position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 999 }}
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div style={{
        background: 'linear-gradient(180deg, #1a237e 0%, #283593 100%)',
        minHeight: '100vh', width: 260,
        position: 'fixed', left: 0, top: 0, zIndex: 1000,
        transition: 'transform 0.3s ease', overflowY: 'auto',
        transform: sidebarOpen ? 'translateX(0)' : undefined
      }} className={`d-none d-md-block ${sidebarOpen ? 'd-block' : ''}`}>

        <div className="p-4 border-bottom" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <div className="d-flex align-items-center gap-2">
            <span style={{ fontSize: '2rem' }}>🚴</span>
            <div>
              <div style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem' }}>Delivery Partner</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.7rem' }}>Santhosh Vegetable Shop</div>
            </div>
          </div>
        </div>

        {/* Partner info */}
        {partner && (
          <div className="p-3 mx-2 mt-2 rounded-3" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div className="d-flex align-items-center gap-2">
              <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.2)', color: 'white', flexShrink: 0 }}>
                {partner.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>{partner.name}</div>
                <div style={{ fontSize: '0.7rem' }}>
                  <span className={`badge ${partner.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
                    {partner.isApproved ? '✓ Approved' : '⏳ Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <nav className="p-2 mt-2">
          {navItems.map(item => (
            <Link key={item.path} to={item.path}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 16px', borderRadius: 10, margin: '2px 8px',
                color: isActive(item.path) ? 'white' : 'rgba(255,255,255,0.75)',
                background: isActive(item.path) ? 'rgba(255,255,255,0.18)' : 'transparent',
                textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem',
                transition: 'all 0.2s'
              }}
              onClick={() => setSidebarOpen(false)}>
              <i className={`bi ${item.icon}`}></i>
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 }}>
          <button onClick={handleLogout}
            style={{
              width: '100%', padding: '10px 16px',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 10, color: 'white', fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
            <i className="bi bi-box-arrow-right"></i>Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 260, padding: 24, minHeight: '100vh', background: '#f4f6f9', flex: 1 }}
        className="delivery-content">
        {/* Top bar */}
        <div className="d-flex align-items-center justify-content-between mb-4 p-3 rounded-3 bg-white shadow-sm">
          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-sm btn-outline-secondary d-md-none rounded-circle"
              style={{ width: 36, height: 36 }}
              onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="bi bi-list"></i>
            </button>
            <h5 className="fw-bold mb-0">{title}</h5>
          </div>
          <Link to="/" className="btn btn-sm btn-outline-success rounded-pill">
            <i className="bi bi-shop me-1"></i>View Store
          </Link>
        </div>

        {children}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .delivery-content { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default DeliveryLayout;
