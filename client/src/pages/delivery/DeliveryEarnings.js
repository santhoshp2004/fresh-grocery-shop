import React, { useState, useEffect } from 'react';
import DeliveryLayout from './DeliveryLayout';
import { dpAuthAPI } from '../../services/api';

const DeliveryEarnings = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dpAuthAPI.getEarnings()
      .then(r => setData(r.data.earnings))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DeliveryLayout title="💰 Earnings & Tips">
      <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>
    </DeliveryLayout>
  );

  return (
    <DeliveryLayout title="💰 Earnings & Tips">
      {/* Summary cards */}
      <div className="row g-4 mb-4">
        {[
          { icon: '💰', label: 'Total Earnings', value: `₹${data?.totalEarnings || 0}`, color: '#2e7d32', bg: '#e8f5e9' },
          { icon: '🎁', label: 'Total Tips', value: `₹${data?.totalTips || 0}`, color: '#e65100', bg: '#fff3e0' },
          { icon: '📦', label: 'Total Deliveries', value: data?.totalDeliveries || 0, color: '#1a237e', bg: '#e8eaf6' },
          { icon: '💵', label: 'Total Income', value: `₹${(data?.totalEarnings || 0) + (data?.totalTips || 0)}`, color: '#6a1b9a', bg: '#f3e5f5' },
        ].map((s, i) => (
          <div key={i} className="col-6 col-md-3">
            <div className="p-4 rounded-4 bg-white shadow-sm" style={{ borderLeft: `4px solid ${s.color}` }}>
              <div style={{ fontSize: '1.8rem' }}>{s.icon}</div>
              <p className="text-muted small mb-1 mt-2">{s.label}</p>
              <h4 className="fw-bold mb-0" style={{ color: s.color }}>{s.value}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Tips from admin */}
      <div className="bg-white rounded-4 shadow-sm p-4 mb-4">
        <h6 className="fw-bold mb-3">🎁 Tips Received from Shop</h6>
        {!data?.tips?.length ? (
          <p className="text-muted">No tips received yet. Keep delivering great service!</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {data.tips.map((tip, i) => (
              <div key={i} className="d-flex justify-content-between align-items-center p-3 rounded-3"
                style={{ background: '#fff8e1' }}>
                <div>
                  <div className="fw-bold">₹{tip.amount} Tip</div>
                  {tip.note && <div className="text-muted small">"{tip.note}"</div>}
                  {tip.order && <div className="text-muted small">Order: #{tip.order?.orderId}</div>}
                </div>
                <div className="text-muted small">{new Date(tip.createdAt).toLocaleDateString('en-IN')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent deliveries */}
      <div className="bg-white rounded-4 shadow-sm p-4">
        <h6 className="fw-bold mb-3">📦 Recent Deliveries</h6>
        {!data?.recentDeliveries?.length ? (
          <p className="text-muted">No deliveries yet</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Order</th>
                  <th>Delivery Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentDeliveries.map((d, i) => (
                  <tr key={i}>
                    <td className="small text-muted">{new Date(d.deliveredAt || d.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="small fw-semibold">#{d.order?.toString().slice(-6)}</td>
                    <td className="fw-bold" style={{ color: '#2e7d32' }}>₹{d.deliveryFee}</td>
                    <td><span className="badge bg-success">Delivered</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DeliveryLayout>
  );
};

export default DeliveryEarnings;
