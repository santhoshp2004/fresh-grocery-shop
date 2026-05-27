import React, { useState, useEffect } from 'react';
import DeliveryLayout from './DeliveryLayout';
import { dpAuthAPI } from '../../services/api';

const CompletedDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dpAuthAPI.getMyDeliveries({ status: 'delivered' })
      .then(r => setDeliveries(r.data.assignments))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DeliveryLayout title="✅ Completed Deliveries">
      <div className="mb-3">
        <span className="badge bg-success px-3 py-2">{deliveries.length} Completed</span>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-success"></div></div>
      ) : deliveries.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <div style={{ fontSize: '4rem' }}>📭</div>
          <h5 className="mt-3 fw-bold">No completed deliveries yet</h5>
          <p className="text-muted">Accept and complete orders to see them here</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {deliveries.map(d => (
            <div key={d._id} className="bg-white rounded-4 shadow-sm p-4">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 className="fw-bold mb-1">Order #{d.order?.orderId}</h6>
                  <span className="badge bg-success">Delivered</span>
                </div>
                <div className="text-end">
                  <div className="fw-bold" style={{ color: '#2e7d32' }}>₹{d.deliveryFee}</div>
                  <small className="text-muted">Delivery fee</small>
                </div>
              </div>
              <div className="text-muted small">
                <i className="bi bi-person me-1"></i>{d.order?.user?.name} &nbsp;|&nbsp;
                <i className="bi bi-geo-alt me-1"></i>{d.customerAddress?.city} &nbsp;|&nbsp;
                <i className="bi bi-calendar me-1"></i>{new Date(d.deliveredAt).toLocaleDateString('en-IN')}
              </div>
              {d.tip > 0 && (
                <div className="mt-2">
                  <span className="badge bg-warning text-dark">🎁 Tip: ₹{d.tip}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DeliveryLayout>
  );
};

export default CompletedDeliveries;
