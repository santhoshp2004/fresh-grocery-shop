import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { adminAPI, orderAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminDeliveryPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [tipModal, setTipModal] = useState(null);
  const [tipForm, setTipForm] = useState({ amount: '', note: '' });
  const [assignModal, setAssignModal] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchPartners = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20, search };
      if (filter !== '') params.isApproved = filter;
      const res = await adminAPI.getDeliveryPartners(params);
      setPartners(res.data.partners);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load partners'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPartners(); }, [search, filter]);

  const handleApprove = async (id, isApproved) => {
    try {
      await adminAPI.updateDPStatus(id, { isApproved });
      toast.success(`Partner ${isApproved ? 'approved' : 'rejected'}!`);
      fetchPartners();
    } catch { toast.error('Failed to update status'); }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await adminAPI.updateDPStatus(id, { isActive });
      toast.success(`Partner ${isActive ? 'activated' : 'deactivated'}!`);
      fetchPartners();
    } catch { toast.error('Failed to update'); }
  };

  const handleGiveTip = async () => {
    if (!tipForm.amount || tipForm.amount <= 0) {
      toast.error('Enter a valid tip amount');
      return;
    }
    setProcessing(true);
    try {
      await adminAPI.giveTip({ deliveryPartnerId: tipModal._id, amount: Number(tipForm.amount), note: tipForm.note });
      toast.success(`₹${tipForm.amount} tip sent to ${tipModal.name}!`);
      setTipModal(null);
      setTipForm({ amount: '', note: '' });
      fetchPartners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send tip');
    } finally {
      setProcessing(false);
    }
  };

  const openAssignModal = async (partner) => {
    setAssignModal(partner);
    try {
      const res = await orderAPI.adminGetAll({ status: 'placed', limit: 20 });
      setPendingOrders(res.data.orders);
    } catch { }
  };

  const handleAssignOrder = async () => {
    if (!selectedOrder) { toast.error('Select an order'); return; }
    setProcessing(true);
    try {
      await adminAPI.assignOrder({ orderId: selectedOrder, deliveryPartnerId: assignModal._id });
      toast.success(`Order assigned to ${assignModal.name}!`);
      setAssignModal(null);
      setSelectedOrder('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AdminLayout title="🚴 Delivery Partners">
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ width: 220, borderRadius: 20 }}
            placeholder="Search partners..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 160, borderRadius: 20 }}
            value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Partners</option>
            <option value="true">Approved</option>
            <option value="false">Pending</option>
          </select>
        </div>
        <span className="badge bg-primary px-3 py-2">{pagination.total} Partners</span>
      </div>

      <div className="rounded-4 overflow-hidden bg-white shadow-sm">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Partner</th>
                  <th>Vehicle</th>
                  <th>Deliveries</th>
                  <th>Earnings</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {partners.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-5 text-muted">No partners found</td></tr>
                ) : partners.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                          style={{ width: 38, height: 38, background: '#e8eaf6', color: '#1a237e', flexShrink: 0 }}>
                          {p.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-semibold">{p.name}</div>
                          <div className="text-muted small">{p.email}</div>
                          <div className="text-muted small">{p.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-capitalize">{p.vehicleType}</div>
                      {p.vehicleNumber && <div className="text-muted small">{p.vehicleNumber}</div>}
                    </td>
                    <td className="fw-bold">{p.totalDeliveries}</td>
                    <td>
                      <div className="fw-bold" style={{ color: '#2e7d32' }}>₹{p.totalEarnings}</div>
                      <div className="text-muted small">Tips: ₹{p.totalTips}</div>
                    </td>
                    <td>
                      <div className="d-flex flex-column gap-1">
                        <span className={`badge ${p.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {p.isApproved ? 'Approved' : 'Pending'}
                        </span>
                        <span className={`badge ${p.isActive ? 'bg-success' : 'bg-danger'}`}>
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {p.isAvailable && <span className="badge bg-info text-dark">Online</span>}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {!p.isApproved ? (
                          <button className="btn btn-sm btn-success rounded-pill" onClick={() => handleApprove(p._id, true)}>
                            Approve
                          </button>
                        ) : (
                          <button className="btn btn-sm btn-outline-warning rounded-pill" onClick={() => handleApprove(p._id, false)}>
                            Revoke
                          </button>
                        )}
                        <button className={`btn btn-sm rounded-pill ${p.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => handleToggleActive(p._id, !p.isActive)}>
                          {p.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn btn-sm btn-outline-warning rounded-pill"
                          onClick={() => setTipModal(p)}>
                          💰 Tip
                        </button>
                        {p.isApproved && (
                          <button className="btn btn-sm btn-outline-primary rounded-pill"
                            onClick={() => openAssignModal(p)}>
                            📦 Assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tip Modal */}
      {tipModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content rounded-4">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">💰 Give Tip to {tipModal.name}</h5>
                <button className="btn-close" onClick={() => setTipModal(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Tip Amount (₹) *</label>
                  <input type="number" className="form-control" min="1" placeholder="Enter amount"
                    value={tipForm.amount} onChange={e => setTipForm({ ...tipForm, amount: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Note (Optional)</label>
                  <input className="form-control" placeholder="Great work today!"
                    value={tipForm.note} onChange={e => setTipForm({ ...tipForm, note: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-outline-secondary rounded-pill" onClick={() => setTipModal(null)}>Cancel</button>
                <button className="btn btn-warning rounded-pill px-4 fw-bold" onClick={handleGiveTip} disabled={processing}>
                  {processing ? 'Sending...' : `Send ₹${tipForm.amount || 0} Tip`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Order Modal */}
      {assignModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content rounded-4">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">📦 Assign Order to {assignModal.name}</h5>
                <button className="btn-close" onClick={() => setAssignModal(null)}></button>
              </div>
              <div className="modal-body">
                <label className="form-label fw-semibold">Select Pending Order</label>
                <select className="form-select" value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)}>
                  <option value="">-- Select Order --</option>
                  {pendingOrders.map(o => (
                    <option key={o._id} value={o._id}>
                      #{o.orderId} — {o.user?.name} — ₹{o.totalAmount}
                    </option>
                  ))}
                </select>
                {pendingOrders.length === 0 && (
                  <p className="text-muted small mt-2">No pending orders available</p>
                )}
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-outline-secondary rounded-pill" onClick={() => setAssignModal(null)}>Cancel</button>
                <button className="btn btn-primary rounded-pill px-4 fw-bold" onClick={handleAssignOrder} disabled={processing}>
                  {processing ? 'Assigning...' : 'Assign Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDeliveryPartners;
