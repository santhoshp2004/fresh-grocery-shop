import React from 'react';
import { Link } from 'react-router-dom';
import { SHOP } from './Navbar';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-5">

          {/* ── Brand & About ── */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span style={{ fontSize: '2.8rem' }}>🥦</span>
              <div>
                <h4 className="mb-0" style={{ color: 'white', fontWeight: 900, fontSize: '1.2rem' }}>
                  {SHOP.name}
                </h4>
                <small style={{ color: 'rgba(255,255,255,0.6)' }}>
                  <i className="bi bi-geo-alt-fill me-1" style={{ color: '#4caf50' }}></i>
                  {SHOP.location}
                </small>
              </div>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.85, fontSize: '0.95rem' }}>
              Your trusted online grocery store for fresh fruits, vegetables, and keerai.
              Delivering within 3 KM radius with freshness guaranteed.
            </p>
            <div className="d-flex gap-2 mt-3 flex-wrap">
              <a href={SHOP.whatsapp} target="_blank" rel="noreferrer"
                className="btn btn-sm fw-semibold"
                style={{ background: '#25d366', color: 'white', borderRadius: 10, padding: '8px 16px' }}>
                <i className="bi bi-whatsapp me-1"></i>WhatsApp
              </a>
              <a href={SHOP.phoneHref}
                className="btn btn-sm fw-semibold"
                style={{ background: 'rgba(255,255,255,0.12)', color: 'white', borderRadius: 10, padding: '8px 16px' }}>
                <i className="bi bi-telephone-fill me-1"></i>Call Us
              </a>
              <a href={`mailto:${SHOP.email}`}
                className="btn btn-sm fw-semibold"
                style={{ background: 'rgba(255,255,255,0.12)', color: 'white', borderRadius: 10, padding: '8px 16px' }}>
                <i className="bi bi-envelope-fill me-1"></i>Email
              </a>
            </div>
          </div>

          {/* ── Quick Links ── */}
          <div className="col-lg-2 col-md-3 col-6">
            <h5>Quick Links</h5>
            <Link to="/">🏠 Home</Link>
            <Link to="/?category=fruit">🍎 Fruits</Link>
            <Link to="/?category=vegetable">🥦 Vegetables</Link>
            <Link to="/?category=keerai">🌿 Keerai</Link>
            <Link to="/cart">🛒 Cart</Link>
            <Link to="/orders">📦 My Orders</Link>
          </div>

          {/* ── Account ── */}
          <div className="col-lg-2 col-md-3 col-6">
            <h5>Account</h5>
            <Link to="/login">🔑 Login</Link>
            <Link to="/register">📝 Register</Link>
            <Link to="/profile">👤 My Profile</Link>
            <Link to="/wishlist">❤️ Wishlist</Link>
          </div>

          {/* ── Contact ── */}
          <div className="col-lg-4 col-md-6">
            <h5>Contact &amp; Hours</h5>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>

              <div className="d-flex align-items-start gap-2 mb-3">
                <i className="bi bi-shop-window mt-1" style={{ color: '#4caf50', fontSize: '1.1rem', flexShrink: 0 }}></i>
                <div>
                  <div style={{ color: 'white', fontWeight: 700 }}>{SHOP.name}</div>
                  <div>{SHOP.location}</div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-telephone-fill" style={{ color: '#4caf50', flexShrink: 0 }}></i>
                <a href={SHOP.phoneHref} style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none' }}>
                  +91 {SHOP.phone}
                </a>
              </div>

              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-whatsapp" style={{ color: '#25d366', flexShrink: 0 }}></i>
                <a href={SHOP.whatsapp} target="_blank" rel="noreferrer"
                  style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none' }}>
                  WhatsApp: +91 {SHOP.phone}
                </a>
              </div>

              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-envelope-fill" style={{ color: '#4caf50', flexShrink: 0 }}></i>
                <a href={`mailto:${SHOP.email}`}
                  style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', wordBreak: 'break-all' }}>
                  {SHOP.email}
                </a>
              </div>

              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-clock-fill" style={{ color: '#4caf50', flexShrink: 0 }}></i>
                <span>Mon–Sun: 6:00 AM – 9:00 PM</span>
              </div>

              <div className="p-3 rounded-3"
                style={{ background: 'rgba(76,175,80,0.12)', border: '1px solid rgba(76,175,80,0.25)' }}>
                <div className="mb-1">
                  <i className="bi bi-truck me-2" style={{ color: '#4caf50' }}></i>
                  <strong style={{ color: 'white' }}>Free delivery</strong> on orders above ₹299
                </div>
                <div>
                  <i className="bi bi-geo-alt me-2" style={{ color: '#4caf50' }}></i>
                  Delivery within <strong style={{ color: 'white' }}>3 KM radius</strong> of {SHOP.location}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="footer-bottom">
          <p className="mb-1">
            © {new Date().getFullYear()} <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{SHOP.name}</strong>.
            All rights reserved. Made with ❤️ in Chennai.
          </p>
          <p style={{ fontSize: '0.82rem' }}>
            📞 {SHOP.phone} &nbsp;|&nbsp;
            📧 {SHOP.email} &nbsp;|&nbsp;
            📍 {SHOP.location} &nbsp;|&nbsp;
            Secure payments by <strong>Razorpay</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
