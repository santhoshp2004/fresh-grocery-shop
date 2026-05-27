import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';

const statusConfig = {
  placed: { label: 'Order Placed', color: '#1565c0', bg: '#e3f2fd', icon: 'bi-bag-check' },
  confirmed: { label: 'Confirmed', color: '#2e7d32', bg: '#e8f5e9', icon: 'bi-check-circle' },
  processing: { label: 'Processing', color: '#e65100', bg: '#fff3e0', icon: 'bi-gear' },
  out_for_delivery: { label: 'Out for Delivery', color: '#6a1b9a', bg: '#f3e5f5', icon: 'bi-truck' },
  delivered: { label: 'Delivered', color: '#1b5e20', bg: '#e8f5e9', icon: 'bi-check-all' },
  cancelled: { label: 'Cancelled', color: '#c62828', bg: '#ffebee', icon: 'bi-x-circle' },
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [cancelling, setCancelling] = useState(null);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll({ page, limit: 10 });
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(orderId);
    try {
      await orderAPI.cancel(orderId, { reason: 'Cancelled by customer' });
      toast.success('Order cancelled successfully');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    } finally {
      setCancelling(null);
    }
  };

  return (
    <>
      <Navbar />
      <BackButton to="/" label="Back to Home" />
      <div className="container py-5">
        <h2 className="fw-bold mb-4">
          <i className="bi bi-bag me-2 text-success"></i>My Orders
          <span className="badge bg-success ms-2" style={{ fontSize: '0.8rem' }}>{pagination.total}</span>
        </h2>

        {loading ? (
          <div className="page-loader"><div className="spinner-custom"></div></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '5rem' }}>📦</div>
            <h4 className="mt-3 fw-bold">No orders yet</h4>
            <p className="text-muted">Start shopping to see your orders here!</p>
            <Link to="/" className="btn btn-success rounded-pill px-5 mt-2">
              <i className="bi bi-shop me-2"></i>Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="d-flex flex-column gap-4">
              {orders.map(order => {
                const status = statusConfig[order.orderStatus] || statusConfig.placed;
                return (
                  <div key={order._id} className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center p-4 border-bottom flex-wrap gap-2">
                      <div>
                        <span className="fw-bold">#{order.orderId}</span>
                        <span className="text-muted ms-3 small">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <span className="order-status-badge" style={{ background: status.bg, color: status.color }}>
                          <i className={`bi ${status.icon} me-1`}></i>{status.label}
                        </span>
                        <span className="fw-bold" style={{ color: '#2e7d32' }}>₹{order.totalAmount?.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="p-4">
                      <div className="d-flex gap-3 flex-wrap mb-3">
                        {order.items?.slice(0, 4).map((item, i) => (
                          <div key={i} className="d-flex align-items-center gap-2">
                            <img src={item.image} alt={item.name}
                              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                              onError={e => { e.target.src = 'https://via.placeholder.com/48x48?text=No+Image'; }} />
                            <div>
                              <div className="small fw-semibold">{item.name}</div>
                              <div className="text-muted" style={{ fontSize: '0.75rem' }}>Qty: {item.quantity}</div>
                            </div>
                          </div>
                        ))}
                        {order.items?.length > 4 && (
                          <div className="d-flex align-items-center">
                            <span className="text-muted small">+{order.items.length - 4} more</span>
                          </div>
                        )}
                      </div>

                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div className="text-muted small">
                          <i className="bi bi-credit-card me-1"></i>
                          {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                          <span className={`ms-2 badge ${order.paymentStatus === 'paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                        <div className="d-flex gap-2">
                          {['placed', 'confirmed'].includes(order.orderStatus) && (
                            <button className="btn btn-sm btn-outline-danger rounded-pill"
                              onClick={() => handleCancel(order._id)}
                              disabled={cancelling === order._id}>
                              {cancelling === order._id ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}
                          <Link to={`/orders/${order._id}`} className="btn btn-sm btn-success rounded-pill px-3">
                            <i className="bi bi-eye me-1"></i>View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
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
          </>
        )}
      </div>
      <Footer />
    </>
  );
};

export default OrdersPage;
