import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { productAPI, wishlistAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StarRating = ({ rating, interactive = false, onRate }) => (
  <div className="d-flex gap-1">
    {[1, 2, 3, 4, 5].map(s => (
      <i key={s}
        className={`bi ${s <= Math.round(rating) ? 'bi-star-fill' : 'bi-star'}`}
        style={{ color: '#ffc107', fontSize: '1.1rem', cursor: interactive ? 'pointer' : 'default' }}
        onClick={() => interactive && onRate && onRate(s)}
      ></i>
    ))}
  </div>
);

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await productAPI.getOne(id);
        setProduct(res.data.product);
      } catch {
        toast.error('Product not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please login to add to cart'); return; }
    setAdding(true);
    await addToCart(product._id, quantity);
    setAdding(false);
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Please login'); return; }
    try {
      const res = await wishlistAPI.toggle(product._id);
      setInWishlist(res.data.added);
      toast.success(res.data.message);
    } catch { toast.error('Failed to update wishlist'); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!review.comment.trim()) { toast.error('Please write a comment'); return; }
    setSubmittingReview(true);
    try {
      const res = await productAPI.addReview(id, review);
      setProduct(res.data.product);
      setReview({ rating: 5, comment: '' });
      toast.success('Review added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="page-loader"><div className="spinner-custom"></div></div>
    </>
  );

  if (!product) return null;

  const discount = product.offerPercentage || (product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);

  return (
    <>
      <Navbar />
      <BackButton label="Back" />
      <div className="container py-5">
        {/* Breadcrumb */}
        <nav className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item">
              <Link to={`/?category=${product.category}`} className="text-capitalize">{product.category}</Link>
            </li>
            <li className="breadcrumb-item active">{product.name}</li>
          </ol>
        </nav>

        <div className="row g-5">
          {/* Image */}
          <div className="col-md-5">
            <div className="position-relative rounded-4 overflow-hidden" style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}>
              <img
                src={product.image || 'https://via.placeholder.com/500x400?text=No+Image'}
                alt={product.name}
                className="w-100"
                style={{ height: 400, objectFit: 'cover' }}
                onError={e => { e.target.src = 'https://via.placeholder.com/500x400?text=No+Image'; }}
              />
              {discount > 0 && (
                <span className="offer-badge" style={{ fontSize: '1rem', padding: '6px 14px' }}>{discount}% OFF</span>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="col-md-7">
            <span className={`badge mb-2 ${product.category === 'fruit' ? 'bg-warning text-dark' : product.category === 'vegetable' ? 'bg-success' : 'bg-purple'}`}
              style={{ background: product.category === 'keerai' ? '#7b1fa2' : undefined }}>
              {product.category === 'fruit' ? '🍎 Fruit' : product.category === 'vegetable' ? '🥦 Vegetable' : '🌿 Keerai'}
            </span>

            <h1 className="fw-bold mb-2" style={{ fontSize: '2rem' }}>{product.name}</h1>
            <p className="text-muted mb-3">per {product.unit || 'kg'}</p>

            <div className="d-flex align-items-center gap-3 mb-3">
              <StarRating rating={product.rating} />
              <span className="text-muted">({product.numReviews} reviews)</span>
            </div>

            <div className="d-flex align-items-center gap-3 mb-4">
              <span style={{ fontSize: '2.2rem', fontWeight: 800, color: '#2e7d32' }}>₹{product.price}</span>
              {product.originalPrice > product.price && (
                <span className="text-muted text-decoration-line-through fs-5">₹{product.originalPrice}</span>
              )}
              {discount > 0 && <span className="badge bg-danger fs-6">Save {discount}%</span>}
            </div>

            {/* Stock */}
            <div className="mb-4">
              {product.stock === 0 ? (
                <span className="badge bg-danger px-3 py-2">Out of Stock</span>
              ) : product.stock <= 10 ? (
                <span className="badge bg-warning text-dark px-3 py-2">⚠️ Only {product.stock} left!</span>
              ) : (
                <span className="badge bg-success px-3 py-2">✓ In Stock ({product.stock} available)</span>
              )}
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="d-flex align-items-center gap-4 mb-4">
                <div className="qty-selector" style={{ padding: '8px 12px' }}>
                  <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}>−</button>
                  <span className="qty-value" style={{ minWidth: 32, fontSize: '1.1rem' }}>{quantity}</span>
                  <button className="qty-btn" onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} disabled={quantity >= product.stock}>+</button>
                </div>
                <span className="text-muted">Total: <strong style={{ color: '#2e7d32' }}>₹{(product.price * quantity).toFixed(2)}</strong></span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="d-flex gap-3 mb-4 flex-wrap">
              <button className="add-to-cart-btn" style={{ maxWidth: 220 }}
                onClick={handleAddToCart} disabled={product.stock === 0 || adding}>
                {adding ? <><span className="spinner-border spinner-border-sm me-2"></span>Adding...</>
                  : <><i className="bi bi-cart-plus me-2"></i>Add to Cart</>}
              </button>
              <button className={`btn rounded-pill px-4 ${inWishlist ? 'btn-danger' : 'btn-outline-danger'}`}
                onClick={handleWishlist}>
                <i className={`bi ${inWishlist ? 'bi-heart-fill' : 'bi-heart'} me-2`}></i>
                {inWishlist ? 'Wishlisted' : 'Wishlist'}
              </button>
            </div>

            {/* Info */}
            <div className="row g-3">
              {[
                { icon: '🚚', label: 'Delivery', value: 'Within 3KM radius' },
                { icon: '⏱️', label: 'Time', value: '2 hours delivery' },
                { icon: '💰', label: 'Free Delivery', value: 'On orders above ₹299' },
                { icon: '↩️', label: 'Returns', value: 'Fresh or money back' },
              ].map((info, i) => (
                <div key={i} className="col-6">
                  <div className="d-flex align-items-center gap-2 p-2 rounded-3" style={{ background: '#f1f8e9' }}>
                    <span>{info.icon}</span>
                    <div>
                      <div className="fw-semibold small">{info.label}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>{info.value}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5">
          <ul className="nav nav-tabs border-0 mb-4">
            {['description', 'nutrition', 'reviews'].map(tab => (
              <li key={tab} className="nav-item">
                <button
                  className={`nav-link text-capitalize fw-semibold ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                  style={{ borderRadius: '10px 10px 0 0' }}
                >
                  {tab === 'description' ? '📋 Description' : tab === 'nutrition' ? '🥗 Nutrition' : `⭐ Reviews (${product.numReviews})`}
                </button>
              </li>
            ))}
          </ul>

          <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            {activeTab === 'description' && (
              <p className="text-muted" style={{ lineHeight: 1.8 }}>{product.description || 'No description available.'}</p>
            )}

            {activeTab === 'nutrition' && (
              product.nutritionInfo ? (
                <div className="row g-3">
                  {Object.entries(product.nutritionInfo).map(([key, val]) => (
                    <div key={key} className="col-6 col-md-3">
                      <div className="text-center p-3 rounded-3" style={{ background: '#f1f8e9' }}>
                        <div className="fw-bold text-capitalize">{key}</div>
                        <div className="text-muted">{val}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted">Nutrition information not available.</p>
            )}

            {activeTab === 'reviews' && (
              <div>
                {product.reviews?.length === 0 ? (
                  <p className="text-muted">No reviews yet. Be the first to review!</p>
                ) : (
                  <div className="mb-4">
                    {product.reviews.map((r, i) => (
                      <div key={i} className="border-bottom pb-3 mb-3">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                            style={{ width: 36, height: 36, background: '#e8f5e9', color: '#2e7d32' }}>
                            {r.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="fw-semibold">{r.name}</div>
                            <StarRating rating={r.rating} />
                          </div>
                          <span className="ms-auto text-muted small">{new Date(r.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="mb-0 text-muted ms-5">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {user && (
                  <form onSubmit={handleReviewSubmit} className="mt-4 p-4 rounded-3" style={{ background: '#f8f9fa' }}>
                    <h6 className="fw-bold mb-3">Write a Review</h6>
                    <div className="mb-3">
                      <label className="form-label">Your Rating</label>
                      <StarRating rating={review.rating} interactive onRate={r => setReview({ ...review, rating: r })} />
                    </div>
                    <div className="mb-3">
                      <textarea className="form-control" rows={3} placeholder="Share your experience..."
                        value={review.comment} onChange={e => setReview({ ...review, comment: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-success rounded-pill px-4" disabled={submittingReview}>
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProductDetailPage;
