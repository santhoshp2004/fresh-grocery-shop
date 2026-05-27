import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const user = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      toast.success(`Welcome to Fresh Grocery Shop, ${user.name}! 🎉`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'];
  const strengthColor = ['', '#f44336', '#ff9800', '#4caf50'];

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-5"
      style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 50%, #e0f2f1 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none">
                <span style={{ fontSize: '3rem' }}>🥦</span>
                <h3 className="fw-bold mt-2" style={{ color: '#2e7d32' }}>Fresh Grocery Shop</h3>
              </Link>
            </div>

            <div className="auth-card">
              <h4 className="fw-bold mb-1">Create Account 🌱</h4>
              <p className="text-muted mb-4">Join us for fresh groceries delivered to your door</p>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold">Full Name <span className="text-danger">*</span></label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-person text-muted"></i>
                      </span>
                      <input type="text" name="name" className="form-control border-start-0 ps-0"
                        placeholder="Your full name" value={form.name} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">Email Address <span className="text-danger">*</span></label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-envelope text-muted"></i>
                      </span>
                      <input type="email" name="email" className="form-control border-start-0 ps-0"
                        placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">Phone Number</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-telephone text-muted"></i>
                      </span>
                      <input type="tel" name="phone" className="form-control border-start-0 ps-0"
                        placeholder="10-digit mobile number" value={form.phone} onChange={handleChange}
                        pattern="[6-9][0-9]{9}" maxLength={10} />
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">Password <span className="text-danger">*</span></label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-lock text-muted"></i>
                      </span>
                      <input type={showPass ? 'text' : 'password'} name="password"
                        className="form-control border-start-0 border-end-0 ps-0"
                        placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required />
                      <button type="button" className="input-group-text bg-light border-start-0"
                        onClick={() => setShowPass(!showPass)}>
                        <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                      </button>
                    </div>
                    {form.password && (
                      <div className="mt-1">
                        <div className="progress" style={{ height: 4 }}>
                          <div className="progress-bar" style={{ width: `${strength * 33}%`, background: strengthColor[strength] }}></div>
                        </div>
                        <small style={{ color: strengthColor[strength] }}>{strengthLabel[strength]} password</small>
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">Confirm Password <span className="text-danger">*</span></label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-lock-fill text-muted"></i>
                      </span>
                      <input type={showPass ? 'text' : 'password'} name="confirmPassword"
                        className={`form-control border-start-0 ps-0 ${form.confirmPassword && form.password !== form.confirmPassword ? 'is-invalid' : ''}`}
                        placeholder="Repeat your password" value={form.confirmPassword} onChange={handleChange} required />
                    </div>
                    {form.confirmPassword && form.password !== form.confirmPassword && (
                      <small className="text-danger">Passwords do not match</small>
                    )}
                  </div>
                </div>

                <button type="submit" className="btn w-100 py-3 fw-bold mt-4"
                  style={{ background: 'linear-gradient(135deg, #2e7d32, #4caf50)', color: 'white', borderRadius: '12px', fontSize: '1rem' }}
                  disabled={loading}>
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Creating Account...</>
                  ) : (
                    <><i className="bi bi-person-plus me-2"></i>Create Account</>
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <p className="text-muted mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="fw-bold text-decoration-none" style={{ color: '#2e7d32' }}>Sign In</Link>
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

export default RegisterPage;
