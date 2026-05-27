import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/SkeletonCard';
import { wishlistAPI } from '../services/api';
import toast from 'react-hot-toast';

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    wishlistAPI.get()
      .then(r => {
        const products = r.data.wishlist?.products || [];
        setWishlist(products);
        setWishlistIds(products.map(p => p._id));
      })
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  }, []);

  const handleWishlistChange = (productId, added) => {
    if (!added) {
      setWishlist(prev => prev.filter(p => p._id !== productId));
      setWishlistIds(prev => prev.filter(id => id !== productId));
    }
  };

  return (
    <>
      <Navbar />
      <BackButton to="/" label="Back to Shop" />
      <div className="container py-5">
        <h2 className="fw-bold mb-4">
          <i className="bi bi-heart-fill me-2 text-danger"></i>
          My Wishlist
          {wishlist.length > 0 && (
            <span className="badge bg-danger ms-2" style={{ fontSize: '0.8rem' }}>{wishlist.length}</span>
          )}
        </h2>

        {loading ? (
          <SkeletonGrid count={4} />
        ) : wishlist.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '5rem' }}>💔</div>
            <h4 className="mt-3 fw-bold">Your wishlist is empty</h4>
            <p className="text-muted">Save products you love to your wishlist!</p>
            <Link to="/" className="btn btn-success rounded-pill px-5 mt-2">
              <i className="bi bi-shop me-2"></i>Browse Products
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {wishlist.map(product => (
              <div key={product._id} className="col-6 col-md-4 col-lg-3">
                <ProductCard
                  product={product}
                  wishlistIds={wishlistIds}
                  onWishlistChange={handleWishlistChange}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default WishlistPage;
