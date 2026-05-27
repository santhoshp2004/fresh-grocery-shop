import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setChangingPass(true);
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <>
      <Navbar />
      <BackButton to="/" label="Back to Home" />
      <div className="container py-5">
        <div className="row g-4">
          {/* Sidebar */}
          <div className="col-md-3">
            <div className="p-4 rounded-4 text-center mb-3" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 80, height: 80, background: 'linear-gradient(135deg, #2e7d32, #4caf50)', fontSize: '2rem', color: 'white', fontWeight: 700 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h5 className="fw-bold mb-1">{user?.name}</h5>
              <p className="text-muted small mb-0">{user?.email}</p>
              <span className={`badge mt-2 ${user?.role === 'admin' ? 'bg-warning text-dark' : 'bg-success'}`}>
                {user?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
              </span>
            </div>

            <div className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              {[
                { key: 'profile', icon: 'bi-person', label: 'My Profile' },
                { key: 'security', icon: 'bi-shield-lock', label: 'Security' },
              ].map(tab => (
                <button key={tab.key}
                  className={`btn w-100 text-start rounded-0 py-3 px-4 ${activeTab === tab.key ? 'btn-success' : ''}`}
                  onClick={() => setActiveTab(tab.key)}>
                  <i className={`bi ${tab.icon} me-2`}></i>{tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="col-md-9">
            {activeTab === 'profile' && (
              <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">👤 My Profile</h5>
                <form onSubmit={handleProfileSave}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Full Name</label>
                      <input className="form-control" value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Phone Number</label>
                      <input className="form-control" value={form.phone}
                        onChange={e => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Email Address</label>
                      <input className="form-control" value={user?.email} disabled />
                      <small className="text-muted">Email cannot be changed</small>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Account Type</label>
                      <input className="form-control text-capitalize" value={user?.role} disabled />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-success rounded-pill px-5" disabled={saving}>
                        {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">🔒 Change Password</h5>
                <form onSubmit={handlePasswordChange}>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold">Current Password</label>
                      <input type="password" className="form-control" value={passwords.currentPassword}
                        onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">New Password</label>
                      <input type="password" className="form-control" value={passwords.newPassword}
                        onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={6} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Confirm New Password</label>
                      <input type="password" className="form-control" value={passwords.confirmPassword}
                        onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })} required />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-success rounded-pill px-5" disabled={changingPass}>
                        {changingPass ? 'Changing...' : 'Change Password'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProfilePage;
