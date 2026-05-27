import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 50%, #e0f2f1 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            {/* Logo */}
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none">
                <span style={{ fontSize: '3rem' }}>🥦</span>
                <h3 className="fw-bold mt-2" style={{ color: '#2e7d32' }}>Fresh Grocery Shop</h3>
              </Link>
            </div>

            <div className="auth-card">
              <h4 className="fw-bold mb-1">Welcome Back! 👋</h4>
              <p className="text-muted mb-4">Sign in to your account</p>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-envelope text-muted"></i>
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-lock text-muted"></i>
                    </span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      autoComplete="current-password"
                    />
                    <button type="button" className="input-group-text bg-light border-start-0"
                      onClick={() => setShowPass(!showPass)}>
                      <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn w-100 py-3 fw-bold"
                  style={{ background: 'linear-gradient(135deg, #2e7d32, #4caf50)', color: 'white', borderRadius: '12px', fontSize: '1rem' }}
                  disabled={loading}
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
                  ) : (
                    <><i className="bi bi-box-arrow-in-right me-2"></i>Sign In</>
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <p className="text-muted mb-0">
                  Don't have an account?{' '}
                  <Link to="/register" className="fw-bold text-decoration-none" style={{ color: '#2e7d32' }}>
                    Create Account
                  </Link>
                </p>
              </div>

              {/* Demo credentials */}
              <div className="mt-4 p-3 rounded-3" style={{ background: '#f1f8e9', border: '1px solid #c8e6c9' }}>
                <p className="mb-1 fw-semibold small" style={{ color: '#2e7d32' }}>
                  <i className="bi bi-info-circle me-1"></i>Demo Credentials
                </p>
                <p className="mb-0 small text-muted">
                  Admin: admin@freshgrocery.com / admin123<br />
                  Customer: test@example.com / test123
                </p>
              </div>
            </div>

            <div className="text-center mt-3">
              <Link to="/" className="text-muted text-decoration-none small">
                <i className="bi bi-arrow-left me-1"></i>Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
