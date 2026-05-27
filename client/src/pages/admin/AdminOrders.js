import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { orderAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ORDER_STATUSES = ['placed', 'confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled'];

const statusColors = {
  placed: 'primary', confirmed: 'success', processing: 'warning',
  out_for_delivery: 'info', delivered: 'success', cancelled: 'danger'
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await orderAPI.adminGetAll(params);
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter, search]);

  const handleUpdateStatus = async () => {
    if (!newStatus) { toast.error('Select a status'); return; }
    setUpdating(true);
    try {
      await orderAPI.adminUpdate(selectedOrder._id, { orderStatus: newStatus, note: statusNote });
      toast.success('Order status updated!');
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AdminLayout title="🛒 Orders Management">
      {/* Filters */}
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ width: 200, borderRadius: 20 }}
            placeholder="Search order ID..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180, borderRadius: 20 }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map(s => (
              <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
        <span className="badge bg-success px-3 py-2">{pagination.total} Total Orders</span>
      </div>

      <div className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        {loading ? (
          <div className="page-loader"><div className="spinner-custom"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-5 text-muted">No orders found</td></tr>
                ) : orders.map(order => (
                  <tr key={order._id}>
                    <td><span className="fw-semibold small">#{order.orderId}</span></td>
                    <td>
                      <div className="fw-semibold">{order.user?.name}</div>
                      <div className="text-muted small">{order.user?.phone}</div>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        {order.items?.slice(0, 2).map((item, i) => (
                          <img key={i} src={item.image} alt={item.name}
                            style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 6 }}
                            onError={e => { e.target.src = 'https://via.placeholder.com/32x32?text=No+Image'; }} />
                        ))}
                        {order.items?.length > 2 && <span className="text-muted small d-flex align-items-center">+{order.items.length - 2}</span>}
                      </div>
                    </td>
                    <td className="fw-bold" style={{ color: '#2e7d32' }}>₹{order.totalAmount?.toFixed(2)}</td>
                    <td>
                      <div className="small">{order.paymentMethod === 'cod' ? 'COD' : 'Online'}</div>
                      <span className={`badge ${order.paymentStatus === 'paid' ? 'bg-success' : 'bg-warning text-dark'}`} style={{ fontSize: '0.65rem' }}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge bg-${statusColors[order.orderStatus] || 'secondary'}`}>
                        {order.orderStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="text-muted small">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary rounded-pill"
                        onClick={() => { setSelectedOrder(order); setNewStatus(order.orderStatus); setStatusNote(''); }}>
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <li key={p} className={`page-item ${pagination.page === p ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => fetchOrders(p)}>{p}</button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Update Status Modal */}
      {selectedOrder && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content rounded-4">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Update Order Status</h5>
                <button className="btn-close" onClick={() => setSelectedOrder(null)}></button>
              </div>
              <div className="modal-body">
                <p className="text-muted mb-3">Order: <strong>#{selectedOrder.orderId}</strong></p>

                {/* Order Items Summary */}
                <div className="mb-3 p-3 rounded-3" style={{ background: '#f8f9fa' }}>
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className="d-flex justify-content-between small mb-1">
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total</span>
                    <span style={{ color: '#2e7d32' }}>₹{selectedOrder.totalAmount?.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">New Status</label>
                  <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {ORDER_STATUSES.map(s => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Note (Optional)</label>
                  <input className="form-control" placeholder="Add a note..."
                    value={statusNote} onChange={e => setStatusNote(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-outline-secondary rounded-pill" onClick={() => setSelectedOrder(null)}>Cancel</button>
                <button className="btn btn-success rounded-pill px-4" onClick={handleUpdateStatus} disabled={updating}>
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
