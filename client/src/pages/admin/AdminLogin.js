import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role !== 'admin') {
        toast.error('Access denied. Admin only.');
        return;
      }
      toast.success(`Welcome, Admin ${user.name}! 👑`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #388e3c 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="text-center mb-4">
              <div style={{ fontSize: '3.5rem' }}>👑</div>
              <h3 className="fw-bold mt-2 text-white">Admin Portal</h3>
              <p className="text-white-50">Santhosh Vegetable Shop</p>
            </div>

            <div className="bg-white rounded-4 p-4 shadow-lg">
              <h5 className="fw-bold mb-1">Admin Login</h5>
              <p className="text-muted small mb-4">Sign in to manage your store</p>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-envelope text-muted"></i>
                    </span>
                    <input type="email" className="form-control border-start-0"
                      placeholder="admin@example.com" value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold small">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-lock text-muted"></i>
                    </span>
                    <input type={showPass ? 'text' : 'password'}
                      className="form-control border-start-0 border-end-0"
                      placeholder="Admin password" value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })} required />
                    <button type="button" className="input-group-text bg-light border-start-0"
                      onClick={() => setShowPass(!showPass)}>
                      <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn w-100 py-2 fw-bold rounded-3"
                  style={{ background: 'linear-gradient(135deg,#1b5e20,#4caf50)', color: 'white' }}
                  disabled={loading}>
                  {loading
                    ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
                    : <><i className="bi bi-shield-lock me-2"></i>Admin Sign In</>}
                </button>
              </form>

              <div className="mt-3 p-3 rounded-3" style={{ background: '#f1f8e9', fontSize: '0.8rem' }}>
                <i className="bi bi-info-circle me-1 text-success"></i>
                <strong>Demo:</strong> admin@freshgrocery.com / admin123
              </div>
            </div>

            <div className="text-center mt-3">
              <a href="/" className="text-white-50 text-decoration-none small">
                <i className="bi bi-arrow-left me-1"></i>Back to Store
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
