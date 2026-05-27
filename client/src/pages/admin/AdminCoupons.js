import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { couponAPI } from '../../services/api';
import toast from 'react-hot-toast';

const today = new Date().toISOString().split('T')[0];
const EMPTY = {
  code: '', description: '', discountType: 'percentage', discountValue: '',
  minOrderAmount: '', maxDiscountAmount: '', usageLimit: '',
  validFrom: today, validUntil: '', isActive: true
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await couponAPI.getAll();
      setCoupons(res.data.coupons);
    } catch { toast.error('Failed to load coupons'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => {
    setEditCoupon(null);
    setForm(EMPTY);
    setShowModal(true);
  };

  const openEdit = (coupon) => {
    setEditCoupon(coupon);
    setForm({
      code: coupon.code, description: coupon.description,
      discountType: coupon.discountType, discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount, maxDiscountAmount: coupon.maxDiscountAmount,
      usageLimit: coupon.usageLimit, validFrom: coupon.validFrom?.split('T')[0],
      validUntil: coupon.validUntil?.split('T')[0], isActive: coupon.isActive
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code || !form.discountValue || !form.validUntil) {
      toast.error('Please fill all required fields');
      return;
    }
    setSaving(true);
    try {
      if (editCoupon) {
        await couponAPI.update(editCoupon._id, form);
        toast.success('Coupon updated!');
      } else {
        await couponAPI.create(form);
        toast.success('Coupon created!');
      }
      setShowModal(false);
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    try {
      await couponAPI.delete(id);
      toast.success('Coupon deleted!');
      fetchCoupons();
    } catch { toast.error('Failed to delete coupon'); }
  };

  const isExpired = (date) => new Date(date) < new Date();

  return (
    <AdminLayout title="🎟️ Coupons Management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <span className="badge bg-success px-3 py-2">{coupons.length} Coupons</span>
        <button className="btn btn-success rounded-pill px-4" onClick={openCreate}>
          <i className="bi bi-plus-circle me-2"></i>Create Coupon
        </button>
      </div>

      <div className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        {loading ? (
          <div className="page-loader"><div className="spinner-custom"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Usage</th>
                  <th>Valid Until</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-5 text-muted">No coupons yet</td></tr>
                ) : coupons.map(c => (
                  <tr key={c._id}>
                    <td>
                      <span className="badge bg-dark px-3 py-2" style={{ fontSize: '0.9rem', letterSpacing: 1 }}>{c.code}</span>
                      {c.description && <div className="text-muted small mt-1">{c.description}</div>}
                    </td>
                    <td>
                      <span className="fw-bold" style={{ color: '#2e7d32' }}>
                        {c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                      </span>
                      {c.maxDiscountAmount > 0 && <div className="text-muted small">Max: ₹{c.maxDiscountAmount}</div>}
                    </td>
                    <td>₹{c.minOrderAmount || 0}</td>
                    <td>
                      <div>{c.usedCount} / {c.usageLimit || '∞'}</div>
                      {c.usageLimit > 0 && (
                        <div className="progress mt-1" style={{ height: 4 }}>
                          <div className="progress-bar bg-success" style={{ width: `${(c.usedCount / c.usageLimit) * 100}%` }}></div>
                        </div>
                      )}
                    </td>
                    <td className={isExpired(c.validUntil) ? 'text-danger' : 'text-muted'}>
                      {new Date(c.validUntil).toLocaleDateString('en-IN')}
                      {isExpired(c.validUntil) && <div className="small">Expired</div>}
                    </td>
                    <td>
                      <span className={`badge ${c.isActive && !isExpired(c.validUntil) ? 'bg-success' : 'bg-secondary'}`}>
                        {c.isActive && !isExpired(c.validUntil) ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => openEdit(c)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => handleDelete(c._id, c.code)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content rounded-4">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">{editCoupon ? 'Edit Coupon' : 'Create Coupon'}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Coupon Code *</label>
                      <input className="form-control text-uppercase" placeholder="e.g. FRESH10"
                        value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                        required disabled={!!editCoupon} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Discount Type *</label>
                      <select className="form-select" value={form.discountType}
                        onChange={e => setForm({ ...form, discountType: e.target.value })}>
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Amount (₹)</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Discount Value *</label>
                      <input type="number" className="form-control" min="0"
                        value={form.discountValue} onChange={e => setForm({ ...form, discountValue: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Max Discount (₹)</label>
                      <input type="number" className="form-control" min="0"
                        value={form.maxDiscountAmount} onChange={e => setForm({ ...form, maxDiscountAmount: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Min Order Amount (₹)</label>
                      <input type="number" className="form-control" min="0"
                        value={form.minOrderAmount} onChange={e => setForm({ ...form, minOrderAmount: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Usage Limit (0 = unlimited)</label>
                      <input type="number" className="form-control" min="0"
                        value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Valid From *</label>
                      <input type="date" className="form-control" value={form.validFrom}
                        onChange={e => setForm({ ...form, validFrom: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Valid Until *</label>
                      <input type="date" className="form-control" value={form.validUntil}
                        onChange={e => setForm({ ...form, validUntil: e.target.value })} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Description</label>
                      <input className="form-control" placeholder="Brief description..."
                        value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input" id="couponActive"
                          checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
                        <label className="form-check-label" htmlFor="couponActive">Active</label>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-4">
                    <button type="submit" className="btn btn-success rounded-pill px-5" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Coupon'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary rounded-pill"
                      onClick={() => setShowModal(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCoupons;
