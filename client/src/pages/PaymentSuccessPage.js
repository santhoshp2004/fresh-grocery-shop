import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';

const PaymentSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { order, paymentMethod } = location.state || {};

  useEffect(() => {
    if (!order) navigate('/');
  }, [order, navigate]);

  if (!order) return null;

  return (
    <>
      <Navbar />
      <BackButton to="/" label="Back to Home" />
      <div className="min-vh-100 d-flex align-items-center justify-content-center py-5"
        style={{ background: 'linear-gradient(135deg, #e8f5e9, #f1f8e9)' }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="text-center p-5 rounded-4" style={{ background: 'white', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
                {/* Success Animation */}
                <div className="mb-4" style={{ animation: 'fadeIn 0.5s ease' }}>
                  <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 100, height: 100, background: 'linear-gradient(135deg, #4caf50, #2e7d32)' }}>
                    <i className="bi bi-check-lg text-white" style={{ fontSize: '3rem' }}></i>
                  </div>
                </div>

                <h2 className="fw-bold mb-2" style={{ color: '#2e7d32' }}>
                  {paymentMethod === 'cod' ? 'Order Placed!' : 'Payment Successful!'}
                </h2>
                <p className="text-muted mb-4">
                  {paymentMethod === 'cod'
                    ? 'Your order has been placed. Pay cash on delivery.'
                    : 'Your payment was successful and order is confirmed!'}
                </p>

                {/* Order Details */}
                <div className="p-4 rounded-3 mb-4 text-start" style={{ background: '#f1f8e9' }}>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Order ID</span>
                    <span className="fw-bold">{order.orderId}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Total Amount</span>
                    <span className="fw-bold" style={{ color: '#2e7d32' }}>₹{order.totalAmount?.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Payment</span>
                    <span className="fw-bold">{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Estimated Delivery</span>
                    <span className="fw-bold">Within 2 Hours</span>
                  </div>
                </div>

                {/* Tracking Steps */}
                <div className="tracking-timeline mb-4 text-start">
                  {[
                    { label: 'Order Placed', done: true },
                    { label: 'Order Confirmed', done: paymentMethod !== 'cod' },
                    { label: 'Being Prepared', done: false },
                    { label: 'Out for Delivery', done: false },
                    { label: 'Delivered', done: false },
                  ].map((s, i) => (
                    <div key={i} className="tracking-step">
                      <div className={`tracking-dot ${s.done ? 'completed' : i === (paymentMethod !== 'cod' ? 2 : 1) ? 'current' : ''}`}></div>
                      <span className={s.done ? 'fw-semibold' : 'text-muted'}>{s.label}</span>
                    </div>
                  ))}
                </div>

                <div className="d-flex flex-column gap-2">
                  <Link to={`/orders/${order._id}`} className="btn btn-success rounded-pill py-2 fw-bold">
                    <i className="bi bi-bag me-2"></i>Track Order
                  </Link>
                  <Link to="/" className="btn btn-outline-success rounded-pill py-2">
                    <i className="bi bi-shop me-2"></i>Continue Shopping
                  </Link>
                </div>

                <p className="text-muted small mt-4">
                  <i className="bi bi-envelope me-1"></i>
                  Order confirmation sent to {order.user?.email || 'your email'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentSuccessPage;
