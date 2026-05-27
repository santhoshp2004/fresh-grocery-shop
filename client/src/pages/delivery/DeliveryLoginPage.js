import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import toast from 'react-hot-toast';

const DeliveryLoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useDeliveryPartner();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const partner = await login(form.email, form.password);
      if (!partner.isApproved) {
        toast('⏳ Your account is pending admin approval. You can view your dashboard but cannot accept orders yet.', { duration: 5000 });
      } else {
        toast.success(`Welcome back, ${partner.name}! 🚴`);
      }
      navigate('/delivery-partner/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #3949ab 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="text-center mb-4">
              <div style={{ fontSize: '3.5rem' }}>🚴</div>
              <h3 className="fw-bold mt-2 text-white">Delivery Partner</h3>
              <p className="text-white-50">Santhosh Vegetable Shop</p>
            </div>

            <div className="bg-white rounded-4 p-4 shadow-lg">
              <h5 className="fw-bold mb-1">Partner Login</h5>
              <p className="text-muted small mb-4">Sign in to your delivery account</p>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <input type="email" className="form-control rounded-3"
                    placeholder="your@email.com" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold small">Password</label>
                  <div className="input-group">
                    <input type={showPass ? 'text' : 'password'} className="form-control rounded-start-3"
                      placeholder="Your password" value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })} required />
                    <button type="button" className="btn btn-outline-secondary rounded-end-3"
                      onClick={() => setShowPass(!showPass)}>
                      <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn w-100 py-2 fw-bold rounded-3"
                  style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white' }}
                  disabled={loading}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</> : '🚴 Sign In'}
                </button>
              </form>

              <div className="text-center mt-3">
                <p className="text-muted small mb-0">
                  New partner?{' '}
                  <Link to="/delivery-partner/register" className="fw-bold text-decoration-none" style={{ color: '#1a237e' }}>
                    Register here
                  </Link>
                </p>
              </div>

              <div className="mt-3 p-3 rounded-3" style={{ background: '#e8eaf6', fontSize: '0.8rem' }}>
                <i className="bi bi-info-circle me-1" style={{ color: '#1a237e' }}></i>
                <strong>Demo:</strong> delivery@test.com / test123
              </div>
            </div>

            <div className="text-center mt-3">
              <Link to="/" className="text-white-50 text-decoration-none small">
                <i className="bi bi-arrow-left me-1"></i>Back to Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryLoginPage;
