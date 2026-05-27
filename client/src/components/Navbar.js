import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

/* ── Shop constants ── */
export const SHOP = {
  name:      'Santhosh Vegetable Shop',
  phone:     '9976017966',
  phoneHref: 'tel:+919976017966',
  whatsapp:  'https://wa.me/919976017966',
  email:     'sannthoshp232004@gmail.com',
  location:  'Perungudi, Chennai',
};

const Navbar = ({ onSearch }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  /* Close dropdown when clicking outside */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    toast.success('Logged out successfully! 👋');
    navigate('/');
  };

  /* Live search — fires on every keystroke */
  const handleChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (onSearch) onSearch(val);          // real-time
  };

  /* Also fire on Enter / submit */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
    else navigate(searchQuery ? `/?search=${encodeURIComponent(searchQuery)}` : '/');
  };

  const clearSearch = () => {
    setSearchQuery('');
    if (onSearch) onSearch('');
    inputRef.current?.focus();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom sticky-top">
      <div className="container" style={{ maxWidth: '1400px' }}>

        {/* ── Brand ── */}
        <Link to="/" className="navbar-brand-logo d-flex align-items-center gap-2 me-3">
          <span style={{ fontSize: '2rem' }}>🥦</span>
          <div>
            <div style={{ fontSize: '1.05rem', lineHeight: 1.1, fontWeight: 800 }}>{SHOP.name}</div>
            <div style={{ fontSize: '0.62rem', opacity: 0.78, fontWeight: 400 }}>
              <i className="bi bi-geo-alt-fill me-1"></i>{SHOP.location}
            </div>
          </div>
        </Link>

        {/* ── Mobile toggle ── */}
        <button
          className="navbar-toggler border-0 ms-auto me-2"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
        >
          <span style={{ color: 'white', fontSize: '1.6rem' }}>☰</span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">

          {/* ── SINGLE Search bar (desktop) ── */}
          <form
            className="d-none d-lg-flex mx-3 flex-grow-1"
            onSubmit={handleSubmit}
            style={{ maxWidth: 480 }}
          >
            <div style={{
              display: 'flex', alignItems: 'center',
              background: 'white', borderRadius: 60,
              padding: '5px 6px 5px 18px',
              boxShadow: '0 3px 16px rgba(0,0,0,0.18)',
              width: '100%',
              transition: 'box-shadow 0.25s',
            }}>
              <i className="bi bi-search text-muted me-2" style={{ fontSize: '1rem' }}></i>
              <input
                ref={inputRef}
                type="text"
                style={{
                  border: 'none', outline: 'none', flex: 1,
                  fontSize: '0.95rem', background: 'transparent', color: '#1a1a1a',
                }}
                placeholder="Search Fruits, Vegetables, Keerai..."
                value={searchQuery}
                onChange={handleChange}
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: '#999', fontSize: '1rem', padding: '0 6px',
                  }}
                  title="Clear"
                >
                  <i className="bi bi-x-circle-fill"></i>
                </button>
              )}
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg,#2e7d32,#4caf50)',
                  color: 'white', border: 'none', borderRadius: 60,
                  padding: '8px 20px', fontWeight: 700, fontSize: '0.88rem',
                  cursor: 'pointer', whiteSpace: 'nowrap',
                }}
              >
                Search
              </button>
            </div>
          </form>

          {/* ── Nav links ── */}
          <ul className="navbar-nav ms-auto align-items-center gap-1">
            <li className="nav-item">
              <Link to="/" className="nav-link">
                <i className="bi bi-house me-1"></i>Home
              </Link>
            </li>

            {user ? (
              <>
                <li className="nav-item">
                  <Link to="/wishlist" className="nav-link">
                    <i className="bi bi-heart me-1"></i>Wishlist
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/orders" className="nav-link">
                    <i className="bi bi-bag me-1"></i>Orders
                  </Link>
                </li>
                <li className="nav-item position-relative">
                  <Link to="/cart" className="nav-link">
                    <i className="bi bi-cart3 me-1"></i>Cart
                    {cartCount > 0 && (
                      <span className="cart-badge">{cartCount > 9 ? '9+' : cartCount}</span>
                    )}
                  </Link>
                </li>
                {user.role === 'admin' && (
                  <li className="nav-item">
                    <Link to="/admin" className="nav-link"
                      style={{ background: 'rgba(255,111,0,0.22)', borderRadius: 8 }}>
                      <i className="bi bi-speedometer2 me-1"></i>Admin
                    </Link>
                  </li>
                )}
                {/* ── Custom React dropdown (no Bootstrap JS needed) ── */}
                <li className="nav-item" ref={dropdownRef} style={{ position: 'relative' }}>
                  <button
                    onClick={() => setDropdownOpen(prev => !prev)}
                    className="nav-link border-0 bg-transparent d-flex align-items-center gap-2"
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: 'rgba(255,255,255,0.22)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '0.95rem', color: 'white',
                      border: dropdownOpen ? '2px solid rgba(255,255,255,0.7)' : '2px solid transparent',
                      transition: 'border 0.2s',
                    }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="d-none d-xl-inline">{user.name?.split(' ')[0]}</span>
                    <i className={`bi bi-chevron-${dropdownOpen ? 'up' : 'down'}`}
                      style={{ fontSize: '0.7rem', opacity: 0.8 }}></i>
                  </button>

                  {/* Dropdown panel */}
                  {dropdownOpen && (
                    <div style={{
                      position: 'absolute',
                      top: 'calc(100% + 10px)',
                      right: 0,
                      background: 'white',
                      borderRadius: 14,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                      minWidth: 210,
                      zIndex: 9999,
                      overflow: 'hidden',
                      animation: 'fadeIn 0.15s ease',
                    }}>
                      {/* User info header */}
                      <div style={{ padding: '14px 18px', background: '#f1f8e9', borderBottom: '1px solid #e8f5e9' }}>
                        <div style={{ fontWeight: 800, color: '#1b5e20', fontSize: '0.95rem' }}>{user.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#666' }}>{user.email}</div>
                        <span className={`badge mt-1 ${user.role === 'admin' ? 'bg-warning text-dark' : 'bg-success'}`}>
                          {user.role === 'admin' ? '👑 Admin' : '🛒 Customer'}
                        </span>
                      </div>

                      {[
                        { to: '/profile', icon: 'bi-person-circle', label: 'My Profile', color: '#2e7d32' },
                        { to: '/orders', icon: 'bi-bag-check', label: 'My Orders', color: '#2e7d32' },
                        { to: '/wishlist', icon: 'bi-heart', label: 'Wishlist', color: '#e53935' },
                      ].map((item, i) => (
                        <Link key={i} to={item.to}
                          onClick={() => setDropdownOpen(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', color: '#333', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 500 }}
                          onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <i className={`bi ${item.icon}`} style={{ color: item.color, fontSize: '1.1rem' }}></i>
                          {item.label}
                        </Link>
                      ))}

                      <div style={{ borderTop: '1px solid #eee', margin: '4px 0' }}></div>

                      {/* Logout button */}
                      <button
                        onClick={handleLogout}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '12px 18px', width: '100%',
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#c62828', fontSize: '0.92rem', fontWeight: 700,
                          textAlign: 'left',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#ffebee'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <i className="bi bi-box-arrow-right" style={{ fontSize: '1.1rem' }}></i>
                        Logout
                      </button>
                    </div>
                  )}
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link to="/login" className="nav-link">
                    <i className="bi bi-person me-1"></i>Login
                  </Link>
                </li>
                <li className="nav-item dropdown" ref={dropdownRef} style={{ position: 'relative' }}>
                  <button
                    onClick={() => setDropdownOpen(prev => !prev)}
                    className="btn btn-sm ms-1 fw-semibold"
                    style={{ background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: 20, padding: '8px 18px' }}>
                    Register ▾
                  </button>
                  {dropdownOpen && (
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                      background: 'white', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                      minWidth: 220, zIndex: 9999, overflow: 'hidden',
                      animation: 'fadeIn 0.15s ease',
                    }}>
                      <div style={{ padding: '10px 16px', background: '#f1f8e9', borderBottom: '1px solid #e8f5e9' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#2e7d32' }}>Choose Account Type</div>
                      </div>
                      <Link to="/register" onClick={() => setDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#333', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <span style={{ fontSize: '1.3rem' }}>🛒</span>
                        <div>
                          <div className="fw-bold">Customer</div>
                          <div style={{ fontSize: '0.75rem', color: '#666' }}>Shop for groceries</div>
                        </div>
                      </Link>
                      <Link to="/delivery-partner/register" onClick={() => setDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#333', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <span style={{ fontSize: '1.3rem' }}>🚴</span>
                        <div>
                          <div className="fw-bold">Delivery Partner</div>
                          <div style={{ fontSize: '0.75rem', color: '#666' }}>Earn by delivering</div>
                        </div>
                      </Link>
                      <Link to="/admin/login" onClick={() => setDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#333', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, borderTop: '1px solid #eee' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <span style={{ fontSize: '1.3rem' }}>👑</span>
                        <div>
                          <div className="fw-bold">Admin</div>
                          <div style={{ fontSize: '0.75rem', color: '#666' }}>Manage the store</div>
                        </div>
                      </Link>
                    </div>
                  )}
                </li>
              </>
            )}
          </ul>

          {/* ── Mobile search + logout (inside collapse) ── */}
          <div className="d-lg-none mt-3">
            {/* Mobile search */}
            <form onSubmit={handleSubmit} className="mb-2">
              <div style={{
                display: 'flex', alignItems: 'center',
                background: 'white', borderRadius: 60,
                padding: '6px 6px 6px 16px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
              }}>
                <i className="bi bi-search text-muted me-2"></i>
                <input
                  type="text"
                  style={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.95rem', background: 'transparent' }}
                  placeholder="Search Fruits, Vegetables, Keerai..."
                  value={searchQuery}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {searchQuery && (
                  <button type="button" onClick={clearSearch}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#999', padding: '0 6px' }}>
                    <i className="bi bi-x-circle-fill"></i>
                  </button>
                )}
                <button type="submit"
                  style={{
                    background: 'linear-gradient(135deg,#2e7d32,#4caf50)',
                    color: 'white', border: 'none', borderRadius: 60,
                    padding: '8px 16px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                  }}>
                  Go
                </button>
              </div>
            </form>

            {/* Mobile logout — always visible when logged in */}
            {user && (
              <button
                onClick={handleLogout}
                style={{
                  width: '100%', padding: '12px 16px',
                  background: 'rgba(198,40,40,0.15)',
                  border: '1px solid rgba(198,40,40,0.4)',
                  borderRadius: 12, color: '#ffcdd2',
                  fontWeight: 700, fontSize: '0.95rem',
                  cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', gap: 8,
                  marginTop: 8,
                }}
              >
                <i className="bi bi-box-arrow-right"></i>
                Logout ({user.name?.split(' ')[0]})
              </button>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
