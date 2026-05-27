import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [toggling, setToggling] = useState(null);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ page, limit: 20, search });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search]);

  const handleToggle = async (userId) => {
    setToggling(userId);
    try {
      const res = await adminAPI.toggleUser(userId);
      toast.success(res.data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setToggling(null);
    }
  };

  return (
    <AdminLayout title="👥 Users Management">
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
        <input className="form-control" style={{ width: 280, borderRadius: 20 }}
          placeholder="Search by name or email..." value={search}
          onChange={e => setSearch(e.target.value)} />
        <span className="badge bg-success px-3 py-2">{pagination.total} Total Users</span>
      </div>

      <div className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        {loading ? (
          <div className="page-loader"><div className="spinner-custom"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-5 text-muted">No users found</td></tr>
                ) : users.map(user => (
                  <tr key={user._id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                          style={{ width: 40, height: 40, background: '#e8f5e9', color: '#2e7d32', flexShrink: 0 }}>
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-semibold">{user.name}</div>
                          <div className="text-muted small">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-muted">{user.phone || '—'}</td>
                    <td>
                      <span className={`badge ${user.role === 'admin' ? 'bg-warning text-dark' : 'bg-primary'}`}>
                        {user.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                      </span>
                    </td>
                    <td className="text-muted small">{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`badge ${user.isActive ? 'bg-success' : 'bg-danger'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      {user.role !== 'admin' && (
                        <button
                          className={`btn btn-sm rounded-pill ${user.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => handleToggle(user._id)}
                          disabled={toggling === user._id}>
                          {toggling === user._id ? '...' : user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <li key={p} className={`page-item ${pagination.page === p ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => fetchUsers(p)}>{p}</button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
