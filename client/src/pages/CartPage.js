import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import { useCart } from '../context/CartContext';

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  const deliveryCharge = cart.totalAmount >= 299 ? 0 : 40;
  const total = cart.totalAmount + deliveryCharge;

  if (loading) return (
    <>
      <Navbar />
      <div className="page-loader"><div className="spinner-custom"></div></div>
    </>
  );

  return (
    <>
      <Navbar />
      <BackButton to="/" label="Back to Shop" />
      <div className="container py-5">
        <h2 className="fw-bold mb-4">
          <i className="bi bi-cart3 me-2 text-success"></i>
          My Cart
          {cart.items?.length > 0 && (
            <span className="badge bg-success ms-2" style={{ fontSize: '0.8rem' }}>{cart.totalItems} items</span>
          )}
        </h2>

        {!cart.items || cart.items.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '5rem' }}>🛒</div>
            <h4 className="mt-3 fw-bold">Your cart is empty</h4>
            <p className="text-muted">Add some fresh groceries to get started!</p>
            <Link to="/" className="btn btn-success rounded-pill px-5 py-2 mt-2">
              <i className="bi bi-shop me-2"></i>Start Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {/* Cart Items */}
            <div className="col-lg-8">
              {cart.items.map(item => (
                <div key={item.product?._id || item._id} className="cart-item">
                  <img
                    src={item.product?.image || 'https://via.placeholder.com/80x80?text=No+Image'}
                    alt={item.product?.name}
                    className="cart-item-img"
                    onError={e => { e.target.src = 'https://via.placeholder.com/80x80?text=No+Image'; }}
                  />
                  <div className="flex-grow-1">
                    <Link to={`/products/${item.product?._id}`} className="text-decoration-none">
                      <h6 className="fw-bold mb-1 text-dark">{item.product?.name}</h6>
                    </Link>
                    <p className="text-muted small mb-2">per {item.product?.unit || 'kg'}</p>
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                      <div className="qty-selector">
                        <button className="qty-btn" onClick={() => updateQuantity(item.product?._id, item.quantity - 1)}
                          disabled={item.quantity <= 1}>−</button>
                        <span className="qty-value">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.product?._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product?.stock}>+</button>
                      </div>
                      <span className="fw-bold" style={{ color: '#2e7d32' }}>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                      <span className="text-muted small">₹{item.price} each</span>
                    </div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger rounded-circle"
                    style={{ width: 36, height: 36 }}
                    onClick={() => removeFromCart(item.product?._id)}
                    title="Remove">
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}

              <div className="mt-3">
                <Link to="/" className="btn btn-outline-success rounded-pill">
                  <i className="bi bi-arrow-left me-2"></i>Continue Shopping
                </Link>
              </div>
            </div>

            {/* Summary */}
            <div className="col-lg-4">
              <div className="cart-summary">
                <h5 className="fw-bold mb-4">Order Summary</h5>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Subtotal ({cart.totalItems} items)</span>
                  <span className="fw-semibold">₹{cart.totalAmount?.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Delivery Charge</span>
                  {deliveryCharge === 0 ? (
                    <span className="text-success fw-semibold">FREE</span>
                  ) : (
                    <span className="fw-semibold">₹{deliveryCharge}</span>
                  )}
                </div>
                {deliveryCharge > 0 && (
                  <div className="alert alert-info py-2 px-3 small mb-3">
                    <i className="bi bi-info-circle me-1"></i>
                    Add ₹{(299 - cart.totalAmount).toFixed(2)} more for free delivery!
                  </div>
                )}
                <hr />
                <div className="d-flex justify-content-between mb-4">
                  <span className="fw-bold fs-5">Total</span>
                  <span className="fw-bold fs-5" style={{ color: '#2e7d32' }}>₹{total.toFixed(2)}</span>
                </div>

                <button className="btn w-100 py-3 fw-bold"
                  style={{ background: 'linear-gradient(135deg, #2e7d32, #4caf50)', color: 'white', borderRadius: '12px', fontSize: '1rem' }}
                  onClick={() => navigate('/checkout')}>
                  <i className="bi bi-bag-check me-2"></i>Proceed to Checkout
                </button>

                <div className="mt-3 text-center">
                  <small className="text-muted">
                    <i className="bi bi-shield-check me-1 text-success"></i>
                    Secure checkout powered by Razorpay
                  </small>
                </div>

                {/* Payment icons */}
                <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
                  {['UPI', 'GPay', 'PhonePe', 'Card', 'COD'].map(m => (
                    <span key={m} className="badge bg-light text-dark border" style={{ fontSize: '0.7rem' }}>{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default CartPage;
