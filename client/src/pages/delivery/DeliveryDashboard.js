import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DeliveryLayout from './DeliveryLayout';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import { dpAuthAPI } from '../../services/api';
import { connectSocket } from '../../services/socket';
import toast from 'react-hot-toast';

const DeliveryDashboard = () => {
  const { partner, updatePartner } = useDeliveryPartner();
  const [earnings, setEarnings] = useState(null);
  const [togglingAvail, setTogglingAvail] = useState(false);

  useEffect(() => {
    dpAuthAPI.getEarnings()
      .then(r => setEarnings(r.data.earnings))
      .catch(() => {});

    // Connect socket for live alerts
    if (partner) {
      const socket = connectSocket({ role: 'deliveryPartner', _id: partner._id });
      socket.on('new-delivery-available', (data) => {
        toast(`🚴 ${data.message}`, { duration: 6000, icon: '📦' });
      });
      socket.on('new-order-assigned', (data) => {
        toast.success(`📦 ${data.message}`, { duration: 8000 });
      });
      socket.on('tip-received', (data) => {
        toast.success(`💰 ${data.message}`, { duration: 8000 });
      });
    }
  }, [partner]);

  const handleToggleAvailability = async () => {
    setTogglingAvail(true);
    try {
      const res = await dpAuthAPI.toggleAvailability();
      updatePartner({ ...partner, isAvailable: res.data.isAvailable });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update availability');
    } finally {
      setTogglingAvail(false);
    }
  };

  const stats = [
    { icon: '📦', label: 'Total Deliveries', value: partner?.totalDeliveries || 0, color: '#1a237e', bg: '#e8eaf6' },
    { icon: '💰', label: 'Total Earnings', value: `₹${partner?.totalEarnings || 0}`, color: '#1b5e20', bg: '#e8f5e9' },
    { icon: '🎁', label: 'Total Tips', value: `₹${partner?.totalTips || 0}`, color: '#e65100', bg: '#fff3e0' },
    { icon: '⭐', label: 'Rating', value: partner?.rating ? `${partner.rating}/5` : 'N/A', color: '#f57f17', bg: '#fffde7' },
  ];

  return (
    <DeliveryLayout title="🚴 Dashboard">
      {/* Approval warning */}
      {!partner?.isApproved && (
        <div className="alert alert-warning rounded-3 mb-4">
          <i className="bi bi-clock-history me-2"></i>
          <strong>Account Pending Approval</strong> — Your account is under review by admin.
          You'll be notified once approved and can start accepting deliveries.
        </div>
      )}

      {/* Availability toggle */}
      {partner?.isApproved && (
        <div className="p-4 rounded-4 mb-4 d-flex align-items-center justify-content-between"
          style={{ background: partner?.isAvailable ? '#e8f5e9' : '#ffebee', border: `2px solid ${partner?.isAvailable ? '#4caf50' : '#ef5350'}` }}>
          <div>
            <h5 className="fw-bold mb-1">
              {partner?.isAvailable ? '🟢 You are Available' : '🔴 You are Unavailable'}
            </h5>
            <p className="text-muted mb-0 small">
              {partner?.isAvailable ? 'You will receive new delivery requests' : 'Toggle to start receiving orders'}
            </p>
          </div>
          <button
            className={`btn fw-bold rounded-pill px-4 ${partner?.isAvailable ? 'btn-danger' : 'btn-success'}`}
            onClick={handleToggleAvailability}
            disabled={togglingAvail}>
            {togglingAvail ? <span className="spinner-border spinner-border-sm"></span>
              : partner?.isAvailable ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="row g-4 mb-4">
        {stats.map((s, i) => (
          <div key={i} className="col-6 col-md-3">
            <div className="p-4 rounded-4 bg-white shadow-sm h-100" style={{ borderLeft: `4px solid ${s.color}` }}>
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted small mb-1">{s.label}</p>
                  <h3 className="fw-bold mb-0">{s.value}</h3>
                </div>
                <div className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{ width: 48, height: 48, background: s.bg, fontSize: '1.5rem' }}>
                  {s.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="row g-4">
        <div className="col-md-6">
          <div className="p-4 rounded-4 bg-white shadow-sm">
            <h6 className="fw-bold mb-3">⚡ Quick Actions</h6>
            <div className="d-flex flex-column gap-2">
              <Link to="/delivery-partner/available" className="btn btn-outline-primary rounded-3 text-start">
                <i className="bi bi-bell me-2"></i>View Available Orders
              </Link>
              <Link to="/delivery-partner/active" className="btn btn-outline-success rounded-3 text-start">
                <i className="bi bi-truck me-2"></i>My Active Delivery
              </Link>
              <Link to="/delivery-partner/earnings" className="btn btn-outline-warning rounded-3 text-start">
                <i className="bi bi-currency-rupee me-2"></i>View Earnings & Tips
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-4 rounded-4 bg-white shadow-sm">
            <h6 className="fw-bold mb-3">📋 Delivery Flow</h6>
            {[
              { step: 1, text: 'Customer places order', done: true },
              { step: 2, text: 'Admin assigns to you', done: false },
              { step: 3, text: 'Accept the order', done: false },
              { step: 4, text: 'Go to shop & pick up', done: false },
              { step: 5, text: 'Deliver to customer', done: false },
            ].map((s, i) => (
              <div key={i} className="d-flex align-items-center gap-2 mb-2">
                <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                  style={{ width: 28, height: 28, background: s.done ? '#4caf50' : '#e0e0e0', color: s.done ? 'white' : '#666', fontSize: '0.8rem', flexShrink: 0 }}>
                  {s.step}
                </div>
                <span className="small" style={{ color: s.done ? '#2e7d32' : '#666' }}>{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DeliveryLayout>
  );
};

export default DeliveryDashboard;
