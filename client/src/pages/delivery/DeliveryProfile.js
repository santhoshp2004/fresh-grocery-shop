import React, { useState } from 'react';
import DeliveryLayout from './DeliveryLayout';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import { dpAuthAPI } from '../../services/api';
import toast from 'react-hot-toast';

const DeliveryProfile = () => {
  const { partner, updatePartner } = useDeliveryPartner();
  const [form, setForm] = useState({
    name: partner?.name || '',
    phone: partner?.phone || '',
    vehicleType: partner?.vehicleType || 'bike',
    vehicleNumber: partner?.vehicleNumber || '',
    licenseNumber: partner?.licenseNumber || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await dpAuthAPI.updateProfile(form);
      updatePartner(res.data.deliveryPartner);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DeliveryLayout title="👤 My Profile">
      <div className="row g-4">
        <div className="col-md-4">
          <div className="bg-white rounded-4 shadow-sm p-4 text-center">
            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
              style={{ width: 80, height: 80, background: 'linear-gradient(135deg,#1a237e,#3949ab)', fontSize: '2rem', color: 'white', fontWeight: 700 }}>
              {partner?.name?.charAt(0).toUpperCase()}
            </div>
            <h5 className="fw-bold mb-1">{partner?.name}</h5>
            <p className="text-muted small mb-2">{partner?.email}</p>
            <div className="d-flex justify-content-center gap-2 flex-wrap">
              <span className={`badge ${partner?.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
                {partner?.isApproved ? '✓ Approved' : '⏳ Pending Approval'}
              </span>
              <span className={`badge ${partner?.isAvailable ? 'bg-success' : 'bg-secondary'}`}>
                {partner?.isAvailable ? '🟢 Online' : '🔴 Offline'}
              </span>
            </div>
            <div className="mt-3 p-3 rounded-3" style={{ background: '#e8eaf6' }}>
              <div className="small text-muted">Vehicle</div>
              <div className="fw-bold text-capitalize">{partner?.vehicleType} {partner?.vehicleNumber && `· ${partner.vehicleNumber}`}</div>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="bg-white rounded-4 shadow-sm p-4">
            <h6 className="fw-bold mb-4">Edit Profile</h6>
            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <input className="form-control rounded-3" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Phone</label>
                  <input className="form-control rounded-3" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">Vehicle Type</label>
                  <select className="form-select rounded-3" value={form.vehicleType}
                    onChange={e => setForm({ ...form, vehicleType: e.target.value })}>
                    <option value="bike">🏍️ Bike</option>
                    <option value="bicycle">🚲 Bicycle</option>
                    <option value="scooter">🛵 Scooter</option>
                    <option value="car">🚗 Car</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">Vehicle Number</label>
                  <input className="form-control rounded-3" value={form.vehicleNumber}
                    onChange={e => setForm({ ...form, vehicleNumber: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">License Number</label>
                  <input className="form-control rounded-3" value={form.licenseNumber}
                    onChange={e => setForm({ ...form, licenseNumber: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Email (cannot change)</label>
                  <input className="form-control rounded-3" value={partner?.email} disabled />
                </div>
                <div className="col-12">
                  <button type="submit" className="btn rounded-pill px-5 fw-bold"
                    style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white' }}
                    disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DeliveryLayout>
  );
};

export default DeliveryProfile;
