import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI } from '../services/api';
import toast from 'react-hot-toast';

const StarRating = ({ rating, numReviews }) => {
  return (
    <div className="d-flex align-items-center gap-1 mb-2">
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <i
            key={star}
            className={`bi ${star <= Math.round(rating) ? 'bi-star-fill' : star - 0.5 <= rating ? 'bi-star-half' : 'bi-star'}`}
          ></i>
        ))}
      </div>
      <span className="rating-count">({numReviews || 0})</span>
    </div>
  );
};

const ProductCard = ({ product, wishlistIds = [], onWishlistChange }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [inWishlist, setInWishlist] = useState(wishlistIds.includes(product._id));

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    if (!navigator.onLine) {
      toast.error('No internet connection!');
      return;
    }
    setAdding(true);
    await addToCart(product._id, quantity);
    setAdding(false);
    setQuantity(1);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add to wishlist');
      return;
    }
    try {
      const res = await wishlistAPI.toggle(product._id);
      setInWishlist(res.data.added);
      toast.success(res.data.message);
      if (onWishlistChange) onWishlistChange(product._id, res.data.added);
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const discountPercent = product.offerPercentage || (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;

  return (
    <div className="card product-card h-100 fade-in">
      {/* Image */}
      <div className="product-img-wrapper">
        <Link to={`/products/${product._id}`}>
          <img
            src={product.image || 'https://via.placeholder.com/300x200?text=No+Image'}
            className="card-img-top"
            alt={product.name}
            loading="lazy"
            onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=No+Image'; }}
          />
        </Link>
        {discountPercent > 0 && (
          <span className="offer-badge">{discountPercent}% OFF</span>
        )}
        <button
          className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
          onClick={handleWishlist}
          title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <i className={`bi ${inWishlist ? 'bi-heart-fill' : 'bi-heart'}`}
            style={{ color: inWishlist ? '#e53935' : '#999' }}></i>
        </button>
      </div>

      {/* Body */}
      <div className="card-body d-flex flex-column">
        {/* Category badge */}
        <span className={`badge mb-2 ${
          product.category === 'fruit' ? 'bg-warning text-dark' :
          product.category === 'vegetable' ? 'bg-success' : 'bg-purple'
        }`} style={{
          width: 'fit-content',
          background: product.category === 'keerai' ? '#7b1fa2' : undefined
        }}>
          {product.category === 'fruit' ? '🍎 Fruit' :
           product.category === 'vegetable' ? '🥦 Vegetable' : '🌿 Keerai'}
        </span>

        <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
          <h6 className="product-name">{product.name}</h6>
        </Link>
        <p className="product-unit">per {product.unit || 'kg'}</p>

        <StarRating rating={product.rating} numReviews={product.numReviews} />

        {/* Price */}
        <div className="d-flex align-items-center mb-2">
          <span className="product-price">₹{product.price}</span>
          {product.originalPrice > product.price && (
            <span className="product-original-price">₹{product.originalPrice}</span>
          )}
        </div>

        {/* Stock */}
        {isOutOfStock ? (
          <span className="stock-out mb-2"><i className="bi bi-x-circle me-1"></i>Out of Stock</span>
        ) : isLowStock ? (
          <span className="stock-low mb-2"><i className="bi bi-exclamation-triangle me-1"></i>Only {product.stock} left!</span>
        ) : (
          <span className="stock-ok mb-2"><i className="bi bi-check-circle me-1"></i>In Stock</span>
        )}

        {/* Quantity + Add to Cart */}
        <div className="mt-auto">
          {!isOutOfStock && (
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="qty-selector">
                <button
                  className="qty-btn"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >−</button>
                <span className="qty-value">{quantity}</span>
                <button
                  className="qty-btn"
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                >+</button>
              </div>
              <small className="text-muted">{product.unit}</small>
            </div>
          )}

          <button
            className="add-to-cart-btn"
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
          >
            {adding ? (
              <><span className="spinner-border spinner-border-sm me-2"></span>Adding...</>
            ) : isOutOfStock ? (
              <><i className="bi bi-x-circle me-2"></i>Out of Stock</>
            ) : (
              <><i className="bi bi-cart-plus me-2"></i>Add to Cart</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
