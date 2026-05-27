import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { adminAPI } from '../../services/api';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    setLoading(true);
    adminAPI.getAnalytics({ period })
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) return (
    <AdminLayout title="Analytics">
      <div className="page-loader"><div className="spinner-custom"></div></div>
    </AdminLayout>
  );

  const maxRevenue = data?.dailyOrders?.length > 0
    ? Math.max(...data.dailyOrders.map(d => d.revenue))
    : 1;

  return (
    <AdminLayout title="📊 Sales Analytics">
      {/* Period Selector */}
      <div className="d-flex gap-2 mb-4">
        {[
          { value: '7', label: 'Last 7 Days' },
          { value: '30', label: 'Last 30 Days' },
          { value: '90', label: 'Last 90 Days' },
        ].map(p => (
          <button key={p.value}
            className={`btn rounded-pill ${period === p.value ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setPeriod(p.value)}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="p-4 rounded-4 mb-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h5 className="fw-bold mb-4">📈 Daily Revenue (Last {period} Days)</h5>
        {data?.dailyOrders?.length === 0 ? (
          <p className="text-muted text-center py-4">No data for this period</p>
        ) : (
          <div className="d-flex align-items-end gap-1" style={{ height: 200, overflowX: 'auto' }}>
            {data?.dailyOrders?.map((d, i) => {
              const height = maxRevenue > 0 ? (d.revenue / maxRevenue) * 160 : 0;
              return (
                <div key={i} className="d-flex flex-column align-items-center" style={{ minWidth: 40, flex: 1 }}>
                  <div className="small text-muted mb-1" style={{ fontSize: '0.6rem' }}>
                    ₹{(d.revenue / 1000).toFixed(1)}k
                  </div>
                  <div className="rounded-top w-100 position-relative"
                    style={{ height: Math.max(height, 4), background: 'linear-gradient(180deg, #66bb6a, #2e7d32)', cursor: 'pointer' }}
                    title={`${d._id}: ₹${d.revenue} (${d.orders} orders)`}>
                  </div>
                  <div className="small text-muted mt-1" style={{ fontSize: '0.6rem', transform: 'rotate(-45deg)', transformOrigin: 'top left', marginTop: 8 }}>
                    {d._id?.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Products */}
      <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h5 className="fw-bold mb-4">🏆 Top Selling Products</h5>
        {data?.topProducts?.length === 0 ? (
          <p className="text-muted text-center py-4">No sales data yet</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                  <th>Performance</th>
                </tr>
              </thead>
              <tbody>
                {data?.topProducts?.map((p, i) => {
                  const maxSold = data.topProducts[0]?.totalSold || 1;
                  return (
                    <tr key={p._id}>
                      <td>
                        <span className={`badge ${i === 0 ? 'bg-warning text-dark' : i === 1 ? 'bg-secondary' : i === 2 ? 'bg-danger' : 'bg-light text-dark'}`}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img src={p.image} alt={p.name}
                            style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 8 }}
                            onError={e => { e.target.src = 'https://via.placeholder.com/40x40?text=No+Image'; }} />
                          <span className="fw-semibold">{p.name}</span>
                        </div>
                      </td>
                      <td className="fw-bold">{p.totalSold}</td>
                      <td className="fw-bold" style={{ color: '#2e7d32' }}>₹{p.revenue?.toLocaleString('en-IN')}</td>
                      <td style={{ width: 150 }}>
                        <div className="progress" style={{ height: 8, borderRadius: 4 }}>
                          <div className="progress-bar bg-success"
                            style={{ width: `${(p.totalSold / maxSold) * 100}%` }}></div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
