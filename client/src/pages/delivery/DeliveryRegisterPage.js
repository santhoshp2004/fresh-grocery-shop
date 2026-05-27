import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import toast from 'react-hot-toast';

const DeliveryRegisterPage = () => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    vehicleType: 'bike', vehicleNumber: '', licenseNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useDeliveryPartner();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Registration successful! Awaiting admin approval. 🎉');
      navigate('/delivery-partner/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-5"
      style={{ background: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #3949ab 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="text-center mb-4">
              <div style={{ fontSize: '3rem' }}>🚴</div>
              <h3 className="fw-bold mt-2 text-white">Join as Delivery Partner</h3>
              <p className="text-white-50">Santhosh Vegetable Shop, Perungudi Chennai</p>
            </div>

            <div className="bg-white rounded-4 p-4 shadow-lg">
              <h5 className="fw-bold mb-4">Create Partner Account</h5>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Full Name *</label>
                    <input className="form-control rounded-3" placeholder="Your full name"
                      value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Email *</label>
                    <input type="email" className="form-control rounded-3" placeholder="email@example.com"
                      value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Phone *</label>
                    <input className="form-control rounded-3" placeholder="10-digit number"
                      value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Password *</label>
                    <input type="password" className="form-control rounded-3" placeholder="Min 6 chars"
                      value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Confirm Password *</label>
                    <input type="password" className="form-control rounded-3" placeholder="Repeat password"
                      value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} required />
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
                    <input className="form-control rounded-3" placeholder="TN 01 AB 1234"
                      value={form.vehicleNumber} onChange={e => setForm({ ...form, vehicleNumber: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">License Number</label>
                    <input className="form-control rounded-3" placeholder="DL number"
                      value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} />
                  </div>
                </div>

                <div className="alert alert-info mt-3 py-2 small">
                  <i className="bi bi-info-circle me-1"></i>
                  Your account will be reviewed by admin before you can start accepting deliveries.
                </div>

                <button type="submit" className="btn w-100 py-2 fw-bold rounded-3 mt-2"
                  style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white' }}
                  disabled={loading}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Registering...</> : '🚴 Register as Partner'}
                </button>
              </form>

              <div className="text-center mt-3">
                <p className="text-muted small mb-0">
                  Already registered?{' '}
                  <Link to="/delivery-partner/login" className="fw-bold text-decoration-none" style={{ color: '#1a237e' }}>
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryRegisterPage;
