import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { adminAPI } from '../../services/api';

const StatCard = ({ icon, label, value, color, bg, link }) => (
  <div className="col-6 col-md-3">
    <Link to={link || '#'} className="text-decoration-none">
      <div className="stat-card" style={{ borderLeftColor: color }}>
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted small mb-1">{label}</p>
            <h3 className="fw-bold mb-0">{value}</h3>
          </div>
          <div className="stat-icon" style={{ background: bg }}>
            <span style={{ fontSize: '1.4rem' }}>{icon}</span>
          </div>
        </div>
      </div>
    </Link>
  </div>
);

const statusBadge = (status) => {
  const map = {
    placed: 'primary', confirmed: 'success', processing: 'warning',
    out_for_delivery: 'info', delivered: 'success', cancelled: 'danger'
  };
  return <span className={`badge bg-${map[status] || 'secondary'}`}>{status?.replace(/_/g, ' ')}</span>;
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout title="Dashboard">
      <div className="page-loader"><div className="spinner-custom"></div></div>
    </AdminLayout>
  );

  const s = stats?.stats || {};

  return (
    <AdminLayout title="📊 Dashboard">
      {/* Stats */}
      <div className="row g-4 mb-4">
        <StatCard icon="👥" label="Total Customers" value={s.totalUsers || 0} color="#2e7d32" bg="#e8f5e9" link="/admin/users" />
        <StatCard icon="📦" label="Total Products" value={s.totalProducts || 0} color="#1565c0" bg="#e3f2fd" link="/admin/products" />
        <StatCard icon="🛒" label="Total Orders" value={s.totalOrders || 0} color="#e65100" bg="#fff3e0" link="/admin/orders" />
        <StatCard icon="💰" label="Total Revenue" value={`₹${(s.totalRevenue || 0).toLocaleString('en-IN')}`} color="#6a1b9a" bg="#f3e5f5" />
      </div>

      <div className="row g-4 mb-4">
        <StatCard icon="⏳" label="Pending Orders" value={s.pendingOrders || 0} color="#ff6f00" bg="#fff8e1" link="/admin/orders" />
        <StatCard icon="✅" label="Delivered" value={s.deliveredOrders || 0} color="#2e7d32" bg="#e8f5e9" link="/admin/orders" />
        <StatCard icon="🚴" label="Delivery Partners" value={s.totalDeliveryPartners || 0} color="#1a237e" bg="#e8eaf6" link="/admin/delivery-partners" />
        <StatCard icon="🟢" label="Partners Online" value={s.activeDeliveryPartners || 0} color="#00897b" bg="#e0f2f1" link="/admin/delivery-partners" />
      </div>

      {/* Monthly Revenue Chart (simple bars) */}
      {stats?.monthlyRevenue?.length > 0 && (
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <h5 className="fw-bold mb-4">📈 Monthly Revenue</h5>
              <div className="d-flex align-items-end gap-2" style={{ height: 200 }}>
                {stats.monthlyRevenue.map((m, i) => {
                  const maxRev = Math.max(...stats.monthlyRevenue.map(x => x.revenue));
                  const height = maxRev > 0 ? (m.revenue / maxRev) * 160 : 0;
                  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                  return (
                    <div key={i} className="d-flex flex-column align-items-center flex-grow-1">
                      <div className="small text-muted mb-1" style={{ fontSize: '0.65rem' }}>₹{(m.revenue / 1000).toFixed(1)}k</div>
                      <div className="rounded-top w-100" style={{
                        height: Math.max(height, 4),
                        background: 'linear-gradient(180deg, #4caf50, #2e7d32)',
                        transition: 'height 0.5s ease'
                      }}></div>
                      <div className="small text-muted mt-1" style={{ fontSize: '0.65rem' }}>{months[m._id.month]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category Sales */}
          <div className="col-lg-4">
            <div className="p-4 rounded-4 h-100" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <h5 className="fw-bold mb-4">🥗 Category Sales</h5>
              {stats?.categorySales?.map((cat, i) => {
                const total = stats.categorySales.reduce((s, c) => s + c.totalSales, 0);
                const pct = total > 0 ? Math.round((cat.totalSales / total) * 100) : 0;
                const colors = { fruit: '#ff6f00', vegetable: '#2e7d32', keerai: '#7b1fa2' };
                const emojis = { fruit: '🍎', vegetable: '🥦', keerai: '🌿' };
                return (
                  <div key={i} className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="fw-semibold">{emojis[cat._id]} {cat._id}</span>
                      <span className="text-muted small">₹{cat.totalSales?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="progress" style={{ height: 8, borderRadius: 4 }}>
                      <div className="progress-bar" style={{ width: `${pct}%`, background: colors[cat._id] || '#2e7d32' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="fw-bold mb-0">🛒 Recent Orders</h5>
          <Link to="/admin/orders" className="btn btn-sm btn-outline-success rounded-pill">View All</Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map(order => (
                <tr key={order._id}>
                  <td><span className="fw-semibold small">#{order.orderId}</span></td>
                  <td>
                    <div className="fw-semibold">{order.user?.name}</div>
                    <div className="text-muted small">{order.user?.email}</div>
                  </td>
                  <td className="fw-bold" style={{ color: '#2e7d32' }}>₹{order.totalAmount?.toFixed(2)}</td>
                  <td>{statusBadge(order.orderStatus)}</td>
                  <td className="text-muted small">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <Link to={`/admin/orders`} className="btn btn-sm btn-outline-primary rounded-pill">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
