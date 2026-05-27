import React, { useState, useEffect } from 'react';
import DeliveryLayout from './DeliveryLayout';
import { dpAuthAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_FLOW = [
  { from: 'accepted', to: 'picked_up', label: 'Mark as Picked Up 📦', color: '#ff6f00', icon: 'bi-bag-check' },
  { from: 'picked_up', to: 'out_for_delivery', label: 'Start Delivery 🚴', color: '#1a237e', icon: 'bi-truck' },
  { from: 'out_for_delivery', to: 'delivered', label: 'Mark as Delivered ✅', color: '#2e7d32', icon: 'bi-check-circle' },
];

const STATUS_LABELS = {
  accepted: { label: 'Order Accepted', color: '#1a237e', bg: '#e8eaf6' },
  picked_up: { label: 'Picked Up from Shop', color: '#ff6f00', bg: '#fff3e0' },
  out_for_delivery: { label: 'Out for Delivery', color: '#6a1b9a', bg: '#f3e5f5' },
  delivered: { label: 'Delivered', color: '#2e7d32', bg: '#e8f5e9' },
};

const ActiveDelivery = () => {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchActive = async () => {
    try {
      const res = await dpAuthAPI.getMyDeliveries({ status: 'accepted,picked_up,out_for_delivery' });
      const active = res.data.assignments?.find(a =>
        ['accepted', 'picked_up', 'out_for_delivery'].includes(a.status)
      );
      setAssignment(active || null);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchActive(); }, []);

  const handleUpdateStatus = async (newStatus) => {
    if (!assignment) return;
    setUpdating(true);
    try {
      await dpAuthAPI.updateStatus(assignment._id, { status: newStatus });
      toast.success(`Status updated to: ${newStatus.replace(/_/g, ' ')}`);
      fetchActive();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const nextAction = STATUS_FLOW.find(s => s.from === assignment?.status);
  const statusInfo = STATUS_LABELS[assignment?.status];

  return (
    <DeliveryLayout title="🚴 Active Delivery">
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : !assignment ? (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <div style={{ fontSize: '4rem' }}>🏁</div>
          <h5 className="mt-3 fw-bold">No active delivery</h5>
          <p className="text-muted">Accept an order from Available Orders to start</p>
        </div>
      ) : (
        <div>
          {/* Status banner */}
          <div className="p-4 rounded-4 mb-4 d-flex align-items-center justify-content-between"
            style={{ background: statusInfo?.bg, border: `2px solid ${statusInfo?.color}` }}>
            <div>
              <h5 className="fw-bold mb-1" style={{ color: statusInfo?.color }}>
                {statusInfo?.label}
              </h5>
              <p className="mb-0 text-muted small">Order #{assignment.order?.orderId}</p>
            </div>
            <span style={{ fontSize: '2.5rem' }}>
              {assignment.status === 'accepted' ? '🏪' : assignment.status === 'picked_up' ? '📦' : '🚴'}
            </span>
          </div>

          {/* Order details */}
          <div className="bg-white rounded-4 shadow-sm p-4 mb-4">
            <h6 className="fw-bold mb-3">📋 Order Details</h6>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="p-3 rounded-3" style={{ background: '#f8f9fa' }}>
                  <p className="fw-semibold mb-1 small text-muted">CUSTOMER</p>
                  <p className="fw-bold mb-1">{assignment.order?.user?.name}</p>
                  <a href={`tel:${assignment.order?.user?.phone}`}
                    className="btn btn-sm btn-outline-success rounded-pill">
                    <i className="bi bi-telephone me-1"></i>{assignment.order?.user?.phone}
                  </a>
                </div>
              </div>
              <div className="col-md-6">
                <div className="p-3 rounded-3" style={{ background: '#f8f9fa' }}>
                  <p className="fw-semibold mb-1 small text-muted">DELIVERY ADDRESS</p>
                  <p className="mb-1 small">{assignment.customerAddress?.addressLine1}</p>
                  <p className="mb-0 small text-muted">{assignment.customerAddress?.city} - {assignment.customerAddress?.pincode}</p>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="mt-3">
              <p className="fw-semibold small mb-2">Items to deliver:</p>
              {assignment.order?.items?.map((item, i) => (
                <div key={i} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <span>{item.name}</span>
                  <span className="badge bg-light text-dark border">× {item.quantity}</span>
                </div>
              ))}
              <div className="d-flex justify-content-between fw-bold mt-2 pt-2">
                <span>Total Amount</span>
                <span style={{ color: '#2e7d32' }}>₹{assignment.order?.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="mt-1">
                <span className="badge bg-info text-dark">
                  {assignment.order?.paymentMethod === 'cod' ? '💵 Collect Cash on Delivery' : '✅ Already Paid Online'}
                </span>
              </div>
            </div>
          </div>

          {/* Shop location */}
          {assignment.status === 'accepted' && (
            <div className="bg-white rounded-4 shadow-sm p-4 mb-4">
              <h6 className="fw-bold mb-3">🏪 Shop Location</h6>
              <p className="mb-2"><i className="bi bi-geo-alt-fill text-danger me-2"></i>Santhosh Vegetable Shop, Perungudi, Chennai</p>
              <p className="mb-3"><i className="bi bi-telephone-fill text-success me-2"></i>9976017966</p>
              <a href="https://maps.google.com/?q=Perungudi+Chennai" target="_blank" rel="noreferrer"
                className="btn btn-outline-primary rounded-pill">
                <i className="bi bi-map me-2"></i>Open in Maps
              </a>
            </div>
          )}

          {/* Action button */}
          {nextAction && (
            <button
              className="btn w-100 py-3 fw-bold rounded-3"
              style={{ background: `linear-gradient(135deg, ${nextAction.color}, ${nextAction.color}dd)`, color: 'white', fontSize: '1.1rem' }}
              onClick={() => handleUpdateStatus(nextAction.to)}
              disabled={updating}>
              {updating
                ? <><span className="spinner-border spinner-border-sm me-2"></span>Updating...</>
                : <><i className={`bi ${nextAction.icon} me-2`}></i>{nextAction.label}</>}
            </button>
          )}

          {assignment.status === 'delivered' && (
            <div className="text-center p-4 bg-white rounded-4 shadow-sm">
              <div style={{ fontSize: '3rem' }}>🎉</div>
              <h5 className="fw-bold mt-2 text-success">Delivery Completed!</h5>
              <p className="text-muted">Great job! Check your earnings.</p>
            </div>
          )}
        </div>
      )}
    </DeliveryLayout>
  );
};

export default ActiveDelivery;
