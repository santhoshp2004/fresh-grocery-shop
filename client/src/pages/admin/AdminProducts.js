import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from './AdminLayout';
import { productAPI } from '../../services/api';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', price: '', originalPrice: '', category: 'fruit',
  stock: '', unit: 'kg', isFeatured: false, offerPercentage: '', tags: '', image: ''
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const fileRef = useRef();

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      const res = await productAPI.getAll(params);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [search, categoryFilter]);

  const openCreate = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview('');
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setForm({
      name: product.name, description: product.description,
      price: product.price, originalPrice: product.originalPrice || '',
      category: product.category, stock: product.stock,
      unit: product.unit || 'kg', isFeatured: product.isFeatured,
      offerPercentage: product.offerPercentage || '',
      tags: product.tags?.join(', ') || '', image: product.image
    });
    setImagePreview(product.image);
    setImageFile(null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.stock) {
      toast.error('Please fill all required fields');
      return;
    }
    if (!editProduct && !imageFile && !form.image) {
      toast.error('Please upload a product image');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (editProduct) {
        await productAPI.update(editProduct._id, fd);
        toast.success('Product updated!');
      } else {
        await productAPI.create(fd);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted!');
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
  };

  const categoryEmoji = { fruit: '🍎', vegetable: '🥦', keerai: '🌿' };

  return (
    <AdminLayout title="📦 Products Management">
      {/* Toolbar */}
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ width: 220, borderRadius: 20 }}
            placeholder="Search products..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 160, borderRadius: 20 }}
            value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            <option value="fruit">🍎 Fruits</option>
            <option value="vegetable">🥦 Vegetables</option>
            <option value="keerai">🌿 Keerai</option>
          </select>
        </div>
        <button className="btn btn-success rounded-pill px-4" onClick={openCreate}>
          <i className="bi bi-plus-circle me-2"></i>Add Product
        </button>
      </div>

      {/* Table */}
      <div className="rounded-4 overflow-hidden" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        {loading ? (
          <div className="page-loader"><div className="spinner-custom"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-5 text-muted">No products found</td></tr>
                ) : products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img src={p.image} alt={p.name}
                          style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 8 }}
                          onError={e => { e.target.src = 'https://via.placeholder.com/50x50?text=No+Image'; }} />
                        <div>
                          <div className="fw-semibold">{p.name}</div>
                          <div className="text-muted small">per {p.unit}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${p.category === 'fruit' ? 'bg-warning text-dark' : p.category === 'vegetable' ? 'bg-success' : 'bg-purple'}`}
                        style={{ background: p.category === 'keerai' ? '#7b1fa2' : undefined }}>
                        {categoryEmoji[p.category]} {p.category}
                      </span>
                    </td>
                    <td>
                      <div className="fw-bold" style={{ color: '#2e7d32' }}>₹{p.price}</div>
                      {p.originalPrice > p.price && <div className="text-muted small text-decoration-line-through">₹{p.originalPrice}</div>}
                    </td>
                    <td>
                      <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock <= 10 ? 'bg-warning text-dark' : 'bg-success'}`}>
                        {p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? `Low: ${p.stock}` : p.stock}
                      </span>
                    </td>
                    <td>
                      <span className="text-warning">★</span> {p.rating?.toFixed(1)} ({p.numReviews})
                    </td>
                    <td>
                      <span className={`badge ${p.isActive ? 'bg-success' : 'bg-secondary'}`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {p.isFeatured && <span className="badge bg-warning text-dark ms-1">Featured</span>}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => openEdit(p)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => handleDelete(p._id, p.name)}>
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

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <li key={p} className={`page-item ${pagination.page === p ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => fetchProducts(p)}>{p}</button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  {editProduct ? '✏️ Edit Product' : '➕ Add New Product'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    {/* Image Upload */}
                    <div className="col-12">
                      <label className="form-label fw-semibold">Product Image *</label>
                      <div className="d-flex align-items-center gap-3">
                        {imagePreview && (
                          <img src={imagePreview} alt="preview"
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10 }} />
                        )}
                        <div>
                          <input type="file" ref={fileRef} accept="image/*" className="d-none"
                            onChange={handleImageChange} />
                          <button type="button" className="btn btn-outline-success rounded-pill"
                            onClick={() => fileRef.current.click()}>
                            <i className="bi bi-upload me-2"></i>
                            {imagePreview ? 'Change Image' : 'Upload Image'}
                          </button>
                          <div className="text-muted small mt-1">JPG, PNG, WebP. Max 5MB</div>
                        </div>
                      </div>
                      {!imageFile && !editProduct && (
                        <div className="mt-2">
                          <label className="form-label small">Or paste image URL:</label>
                          <input className="form-control form-control-sm" placeholder="https://..."
                            value={form.image} onChange={e => { setForm({ ...form, image: e.target.value }); setImagePreview(e.target.value); }} />
                        </div>
                      )}
                    </div>

                    <div className="col-md-8">
                      <label className="form-label fw-semibold">Product Name *</label>
                      <input className="form-control" value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Category *</label>
                      <select className="form-select" value={form.category}
                        onChange={e => setForm({ ...form, category: e.target.value })}>
                        <option value="fruit">🍎 Fruit</option>
                        <option value="vegetable">🥦 Vegetable</option>
                        <option value="keerai">🌿 Keerai</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">Description *</label>
                      <textarea className="form-control" rows={3} value={form.description}
                        onChange={e => setForm({ ...form, description: e.target.value })} required />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Price (₹) *</label>
                      <input type="number" className="form-control" min="0" step="0.01"
                        value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Original Price (₹)</label>
                      <input type="number" className="form-control" min="0" step="0.01"
                        value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Stock *</label>
                      <input type="number" className="form-control" min="0"
                        value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Unit</label>
                      <select className="form-select" value={form.unit}
                        onChange={e => setForm({ ...form, unit: e.target.value })}>
                        {['kg', 'g', 'piece', 'bunch', 'dozen', 'litre', '500g', '250g'].map(u => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Offer % (0-100)</label>
                      <input type="number" className="form-control" min="0" max="100"
                        value={form.offerPercentage} onChange={e => setForm({ ...form, offerPercentage: e.target.value })} />
                    </div>
                    <div className="col-md-8">
                      <label className="form-label fw-semibold">Tags (comma separated)</label>
                      <input className="form-control" placeholder="organic, fresh, seasonal"
                        value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input" id="featured"
                          checked={form.isFeatured}
                          onChange={e => setForm({ ...form, isFeatured: e.target.checked })} />
                        <label className="form-check-label fw-semibold" htmlFor="featured">
                          ⭐ Mark as Featured Product
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button type="submit" className="btn btn-success rounded-pill px-5" disabled={saving}>
                      {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Save Product'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary rounded-pill px-4"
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

export default AdminProducts;
