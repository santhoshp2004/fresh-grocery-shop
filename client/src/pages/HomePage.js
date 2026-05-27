import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/SkeletonCard';
import DeliveryChecker from '../components/DeliveryChecker';
import { productAPI, wishlistAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SHOP } from '../components/Navbar';

/* ── Constants ── */
const CATEGORIES = [
  { key: 'all',       label: 'All Products', emoji: '🛒', cls: 'all' },
  { key: 'fruit',     label: 'Fruits',       emoji: '🍎', cls: 'fruits' },
  { key: 'vegetable', label: 'Vegetables',   emoji: '🥦', cls: 'vegetables' },
  { key: 'keerai',    label: 'Keerai',       emoji: '🌿', cls: 'keerai' },
];

const STATS = [
  { icon: '🚚', text: 'Free Delivery above ₹299' },
  { icon: '⏱️', text: 'Delivery in 2 Hours' },
  { icon: '🌿', text: '100% Fresh & Organic' },
  { icon: '📍', text: '3 KM · Perungudi, Chennai' },
];

const WHY_US = [
  { icon: '🌱', title: 'Farm Fresh',     desc: 'Directly sourced from local farms. No middlemen, maximum freshness.' },
  { icon: '⚡', title: 'Fast Delivery',  desc: 'Get your groceries delivered within 2 hours of ordering.' },
  { icon: '💰', title: 'Best Prices',    desc: 'Competitive prices with regular offers and discount coupons.' },
  { icon: '🔒', title: 'Secure Payment', desc: 'Pay safely via UPI, cards, net banking or Cash on Delivery.' },
];

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  /* ── State ── */
  const [allProducts, setAllProducts]   = useState([]);   // full list from API
  const [products, setProducts]         = useState([]);   // filtered/displayed list
  const [featured, setFeatured]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [wishlistIds, setWishlistIds]   = useState([]);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery]   = useState(searchParams.get('search') || '');
  const [sort, setSort]                 = useState('createdAt');
  const [pagination, setPagination]     = useState({ total: 0, pages: 1, page: 1 });

  const { user } = useAuth();
  const productSectionRef = useRef(null);   // scroll target

  /* ── Fetch from API ── */
  const fetchProducts = useCallback(async (cat, sortBy, page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 48, sort: sortBy }; // fetch more so client filter works
      if (cat && cat !== 'all') params.category = cat;
      const res = await productAPI.getAll(params);
      setAllProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Re-fetch when category or sort changes ── */
  useEffect(() => {
    fetchProducts(activeCategory, sort);
    // eslint-disable-next-line
  }, [activeCategory, sort]);

  /* ── Client-side filter whenever allProducts or searchQuery changes ── */
  useEffect(() => {
    if (!searchQuery.trim()) {
      setProducts(allProducts);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const filtered = allProducts.filter(p =>
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.tags?.some(t => t.toLowerCase().includes(q))
    );
    setProducts(filtered);

    // Scroll to product section smoothly
    if (productSectionRef.current) {
      productSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [allProducts, searchQuery]);

  /* ── Featured & wishlist ── */
  useEffect(() => {
    productAPI.getFeatured().then(r => setFeatured(r.data.products)).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      wishlistAPI.get()
        .then(r => setWishlistIds(r.data.wishlist?.products?.map(p => p._id || p) || []))
        .catch(() => {});
    }
  }, [user]);

  /* ── Handlers ── */
  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    setSearchQuery('');
    setSearchParams(cat !== 'all' ? { category: cat } : {});
  };

  // Called by Navbar on every keystroke
  const handleSearch = (q) => {
    setSearchQuery(q);
    if (q) {
      setActiveCategory('all');
      setSearchParams({ search: q });
    } else {
      setSearchParams({});
    }
  };

  const handleWishlistChange = (productId, added) => {
    setWishlistIds(prev => added ? [...prev, productId] : prev.filter(id => id !== productId));
  };

  const categoryTitle = CATEGORIES.find(c => c.key === activeCategory);

  /* ── Displayed count ── */
  const displayCount = searchQuery ? products.length : pagination.total;

  return (
    <>
      <Navbar onSearch={handleSearch} />

      {/* ══════════════ HERO ══════════════ */}
      <section className="hero-section">
        <div className="container position-relative" style={{ zIndex: 1 }}>
          <div className="row align-items-center g-4">

            {/* Left */}
            <div className="col-lg-6 col-xl-7">
              <div className="fade-in">
                <span className="badge mb-3 px-4 py-2"
                  style={{ background: 'rgba(255,255,255,0.22)', color: 'white', borderRadius: 30, fontSize: '0.95rem', fontWeight: 600 }}>
                  🚚 Free delivery above ₹299 · Within 3 KM · {SHOP.location}
                </span>

                <h1 className="hero-title mb-0">{SHOP.name}</h1>
                <h1 className="hero-title" style={{ color: '#a5d6a7' }}>
                  Fresh &amp; Fast Delivery 🥬
                </h1>

                <p className="hero-subtitle">
                  Order fresh fruits, vegetables &amp; keerai online.<br />
                  Farm-fresh quality, right to your doorstep in {SHOP.location}.
                </p>

                {/* Contact strip */}
                <div className="d-flex flex-wrap gap-3 mb-4">
                  <a href={SHOP.phoneHref}
                    style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600 }}>
                    <i className="bi bi-telephone-fill me-1" style={{ color: '#a5d6a7' }}></i>
                    {SHOP.phone}
                  </a>
                  <a href={SHOP.whatsapp} target="_blank" rel="noreferrer"
                    style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600 }}>
                    <i className="bi bi-whatsapp me-1" style={{ color: '#a5d6a7' }}></i>
                    WhatsApp
                  </a>
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem' }}>
                    <i className="bi bi-geo-alt-fill me-1" style={{ color: '#a5d6a7' }}></i>
                    {SHOP.location}
                  </span>
                </div>

                {/* Delivery checker */}
                <DeliveryChecker />
              </div>
            </div>

            {/* Right — decorative */}
            <div className="col-lg-6 col-xl-5 text-center d-none d-lg-block">
              <span className="hero-emoji">🛒</span>
              <div className="d-flex justify-content-center gap-3 mt-3 flex-wrap">
                {['🍎', '🥦', '🌿', '🍋', '🥕', '🍅', '🍇', '🥝'].map((e, i) => (
                  <span key={i} style={{
                    fontSize: '2.4rem',
                    animation: `float ${2 + i * 0.25}s ease-in-out infinite`,
                    display: 'inline-block',
                  }}>{e}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ STATS BAR ══════════════ */}
      <div className="stats-bar">
        <div className="container">
          <div className="row text-center g-2">
            {STATS.map((s, i) => (
              <div key={i} className="col-6 col-md-3 d-flex align-items-center justify-content-center gap-2">
                <span style={{ fontSize: '1.3rem' }}>{s.icon}</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════ MAIN CONTENT ══════════════ */}
      <div className="container py-5">

        {/* Category Buttons */}
        <section className="category-section">
          <div className="text-center mb-5">
            <h2 className="section-title d-inline-block">Shop by Category</h2>
          </div>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`category-btn ${cat.cls} ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat.key)}
              >
                <span style={{ fontSize: '1.5rem' }}>{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Offer Banner */}
        <div className="offer-banner my-5 fade-in">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h3 className="fw-bold mb-2" style={{ fontSize: '1.6rem' }}>🎉 Special Offer Today!</h3>
              <p className="mb-3 opacity-90" style={{ fontSize: '1.05rem' }}>
                Get <strong>FREE delivery</strong> on your first order.
                Use code:{' '}
                <strong style={{ background: 'rgba(255,255,255,0.25)', padding: '2px 12px', borderRadius: 8 }}>
                  FRESH10
                </strong>{' '}
                for 10% off!
              </p>
              <div className="d-flex gap-2 flex-wrap">
                {[
                  { label: '🍎 Fresh Fruits',  color: '#e65100' },
                  { label: '🥦 Vegetables',     color: '#1b5e20' },
                  { label: '🌿 Keerai',         color: '#4a148c' },
                ].map((b, i) => (
                  <span key={i} className="badge bg-white px-3 py-2"
                    style={{ fontSize: '0.95rem', color: b.color, fontWeight: 700 }}>
                    {b.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="col-md-4 text-end d-none d-md-block">
              <span style={{ fontSize: '6rem' }}>🛍️</span>
            </div>
          </div>
        </div>

        {/* Featured Products — hide when searching */}
        {featured.length > 0 && activeCategory === 'all' && !searchQuery && (
          <section className="mb-5">
            <div className="section-header">
              <h2 className="section-title">⭐ Featured Products</h2>
            </div>
            <div className="row g-4">
              {featured.slice(0, 8).map(p => (
                <div key={p._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard product={p} wishlistIds={wishlistIds} onWishlistChange={handleWishlistChange} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ══ PRODUCTS SECTION — scroll target ══ */}
        <section ref={productSectionRef}>
          <div className="section-header">
            <h2 className="section-title">
              {searchQuery ? (
                <>🔍 Results for "<span style={{ color: '#2e7d32' }}>{searchQuery}</span>"</>
              ) : (
                <>{categoryTitle?.emoji} {categoryTitle?.label}</>
              )}
              <span className="ms-2 badge bg-success"
                style={{ fontSize: '0.72rem', verticalAlign: 'middle', fontWeight: 700 }}>
                {displayCount} items
              </span>
            </h2>

            <div className="d-flex align-items-center gap-2">
              {searchQuery && (
                <button
                  className="btn btn-sm btn-outline-secondary rounded-pill"
                  onClick={() => handleSearch('')}
                >
                  <i className="bi bi-x me-1"></i>Clear Search
                </button>
              )}
              <select
                className="form-select"
                style={{ width: 'auto', borderRadius: 24, fontWeight: 600, fontSize: '0.9rem' }}
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="createdAt">Latest</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={8} />
          ) : products.length === 0 ? (
            <div className="text-center py-5">
              <div style={{ fontSize: '5rem' }}>🔍</div>
              <h4 className="mt-3 fw-bold">
                {searchQuery ? `No products found for "${searchQuery}"` : 'No products found'}
              </h4>
              <p className="text-muted">Try a different name or browse by category</p>
              <div className="d-flex gap-2 justify-content-center mt-3 flex-wrap">
                <button className="btn btn-success rounded-pill px-4 fw-bold"
                  onClick={() => { handleSearch(''); handleCategoryClick('all'); }}>
                  View All Products
                </button>
                <a href={SHOP.whatsapp} target="_blank" rel="noreferrer"
                  className="btn rounded-pill px-4 fw-bold"
                  style={{ background: '#25d366', color: 'white' }}>
                  <i className="bi bi-whatsapp me-1"></i>Ask on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {products.map(p => (
                <div key={p._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard product={p} wishlistIds={wishlistIds} onWishlistChange={handleWishlistChange} />
                </div>
              ))}
            </div>
          )}

          {/* Pagination — only when not searching */}
          {!searchQuery && pagination.pages > 1 && (
            <div className="d-flex justify-content-center mt-5">
              <nav>
                <ul className="pagination pagination-lg">
                  <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link rounded-pill me-1"
                      onClick={() => fetchProducts(activeCategory, sort, pagination.page - 1)}>
                      ‹ Prev
                    </button>
                  </li>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                    <li key={p} className={`page-item ${pagination.page === p ? 'active' : ''}`}>
                      <button className="page-link rounded-pill mx-1"
                        onClick={() => fetchProducts(activeCategory, sort, p)}>{p}</button>
                    </li>
                  ))}
                  <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                    <button className="page-link rounded-pill ms-1"
                      onClick={() => fetchProducts(activeCategory, sort, pagination.page + 1)}>
                      Next ›
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </section>

        {/* Why Choose Us */}
        <section className="mt-5 pt-4 pb-2">
          <div className="text-center mb-5">
            <h2 className="section-title d-inline-block">Why Choose {SHOP.name}?</h2>
          </div>
          <div className="row g-4">
            {WHY_US.map((f, i) => (
              <div key={i} className="col-6 col-md-3">
                <div className="text-center p-4 rounded-4 h-100"
                  style={{ background: 'white', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', transition: 'transform 0.28s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-6px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ fontSize: '3rem' }}>{f.icon}</div>
                  <h6 className="fw-bold mt-3 mb-2" style={{ fontSize: '1.05rem' }}>{f.title}</h6>
                  <p className="text-muted mb-0" style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="mt-5 pt-2 pb-4">
          <div className="text-center mb-4">
            <h2 className="section-title d-inline-block">Contact Us</h2>
          </div>
          <div className="row g-4 justify-content-center">
            {[
              { icon: '📞', label: 'Call Us', value: `+91 ${SHOP.phone}`, href: SHOP.phoneHref, color: '#2e7d32' },
              { icon: '💬', label: 'WhatsApp', value: `+91 ${SHOP.phone}`, href: SHOP.whatsapp, color: '#25d366' },
              { icon: '📧', label: 'Email', value: SHOP.email, href: `mailto:${SHOP.email}`, color: '#1565c0' },
              { icon: '📍', label: 'Location', value: SHOP.location, href: '#', color: '#e65100' },
            ].map((c, i) => (
              <div key={i} className="col-6 col-md-3">
                <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer" className="text-decoration-none">
                  <div className="text-center p-4 rounded-4 h-100"
                    style={{ background: 'white', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', transition: 'transform 0.28s ease' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                    <div style={{ fontSize: '2.5rem' }}>{c.icon}</div>
                    <div className="fw-bold mt-2" style={{ color: c.color }}>{c.label}</div>
                    <div className="text-muted small mt-1" style={{ wordBreak: 'break-all' }}>{c.value}</div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </section>

      </div>

      <Footer />
    </>
  );
};

export default HomePage;
