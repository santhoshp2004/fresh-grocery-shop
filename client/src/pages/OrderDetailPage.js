import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';

const statusSteps = ['placed', 'confirmed', 'processing', 'out_for_delivery', 'delivered'];

const statusConfig = {
  placed: { label: 'Order Placed', icon: '📦', color: '#1565c0' },
  confirmed: { label: 'Confirmed', icon: '✅', color: '#2e7d32' },
  processing: { label: 'Processing', icon: '⚙️', color: '#e65100' },
  out_for_delivery: { label: 'Out for Delivery', icon: '🚚', color: '#6a1b9a' },
  delivered: { label: 'Delivered', icon: '🎉', color: '#1b5e20' },
  cancelled: { label: 'Cancelled', icon: '❌', color: '#c62828' },
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOne(id)
      .then(r => setOrder(r.data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <>
      <Navbar />
      <div className="page-loader"><div className="spinner-custom"></div></div>
    </>
  );

  if (!order) return (
    <>
      <Navbar />
      <div className="container py-5 text-center">
        <h4>Order not found</h4>
        <Link to="/orders" className="btn btn-success mt-3">Back to Orders</Link>
      </div>
    </>
  );

  const currentStepIndex = statusSteps.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';

  return (
    <>
      <Navbar />
      <BackButton to="/orders" label="My Orders" />
      <div className="container py-5">
        <div className="d-flex align-items-center gap-3 mb-4">
          <h2 className="fw-bold mb-0">Order #{order.orderId}</h2>
          <span className={`order-status-badge status-${order.orderStatus}`}>
            {statusConfig[order.orderStatus]?.icon} {statusConfig[order.orderStatus]?.label}
          </span>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            {/* Tracking */}
            {!isCancelled && (
              <div className="p-4 rounded-4 mb-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">🚚 Order Tracking</h5>
                <div className="d-flex justify-content-between position-relative">
                  <div className="position-absolute" style={{ top: 20, left: '10%', right: '10%', height: 3, background: '#e0e0e0', zIndex: 0 }}>
                    <div style={{ height: '100%', background: '#4caf50', width: `${Math.max(0, (currentStepIndex / (statusSteps.length - 1)) * 100)}%`, transition: 'width 0.5s ease' }}></div>
                  </div>
                  {statusSteps.map((step, i) => {
                    const done = i <= currentStepIndex;
                    const current = i === currentStepIndex;
                    return (
                      <div key={step} className="text-center" style={{ zIndex: 1, flex: 1 }}>
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                          style={{
                            width: 40, height: 40,
                            background: done ? '#4caf50' : '#e0e0e0',
                            color: done ? 'white' : '#999',
                            border: current ? '3px solid #2e7d32' : 'none',
                            fontSize: '1.1rem',
                            animation: current ? 'pulse 1.5s infinite' : 'none'
                          }}>
                          {done ? <i className="bi bi-check"></i> : <span style={{ fontSize: '0.8rem' }}>{i + 1}</span>}
                        </div>
                        <div className="small fw-semibold" style={{ color: done ? '#2e7d32' : '#999', fontSize: '0.7rem' }}>
                          {statusConfig[step]?.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="p-4 rounded-4 mb-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <h5 className="fw-bold mb-4">🛒 Order Items</h5>
              {order.items?.map((item, i) => (
                <div key={i} className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                  <img src={item.image} alt={item.name}
                    style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 10 }}
                    onError={e => { e.target.src = 'https://via.placeholder.com/70x70?text=No+Image'; }} />
                  <div className="flex-grow-1">
                    <div className="fw-bold">{item.name}</div>
                    <div className="text-muted small">Qty: {item.quantity} × ₹{item.price} per {item.unit}</div>
                  </div>
                  <div className="fw-bold" style={{ color: '#2e7d32' }}>₹{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            {/* Delivery Address */}
            <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <h5 className="fw-bold mb-3">📍 Delivery Address</h5>
              <p className="mb-1 fw-semibold">{order.shippingAddress?.fullName}</p>
              <p className="text-muted mb-1">{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && <p className="text-muted mb-1">{order.shippingAddress.addressLine2}</p>}
              <p className="text-muted mb-1">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
              <p className="text-muted mb-0"><i className="bi bi-telephone me-1"></i>{order.shippingAddress?.phone}</p>
            </div>
          </div>

          {/* Summary */}
          <div className="col-lg-4">
            <div className="cart-summary">
              <h5 className="fw-bold mb-4">Payment Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Items Total</span>
                <span>₹{order.itemsPrice?.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Delivery</span>
                <span className={order.deliveryCharge === 0 ? 'text-success' : ''}>
                  {order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount</span>
                  <span>-₹{order.discount?.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                <span>Total</span>
                <span style={{ color: '#2e7d32' }}>₹{order.totalAmount?.toFixed(2)}</span>
              </div>

              <div className="p-3 rounded-3 mb-3" style={{ background: '#f1f8e9' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted small">Payment Method</span>
                  <span className="fw-semibold small">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted small">Payment Status</span>
                  <span className={`badge ${order.paymentStatus === 'paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-3" style={{ background: '#f8f9fa' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted small">Order Date</span>
                  <span className="small">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                {order.estimatedDelivery && (
                  <div className="d-flex justify-content-between">
                    <span className="text-muted small">Est. Delivery</span>
                    <span className="small">{new Date(order.estimatedDelivery).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 d-flex flex-column gap-2">
                <a href="tel:+919876543210" className="btn btn-outline-success rounded-pill btn-sm">
                  <i className="bi bi-telephone me-1"></i>Call for Support
                </a>
                <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer"
                  className="btn btn-sm rounded-pill" style={{ background: '#25d366', color: 'white' }}>
                  <i className="bi bi-whatsapp me-1"></i>WhatsApp Support
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderDetailPage;
