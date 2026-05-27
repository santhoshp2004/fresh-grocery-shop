import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Contexts
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { DeliveryPartnerProvider, useDeliveryPartner } from './context/DeliveryPartnerContext';

// ── Customer Pages ──
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import WishlistPage from './pages/WishlistPage';

// ── Admin Pages ──
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminDeliveryPartners from './pages/admin/AdminDeliveryPartners';

// ── Delivery Partner Pages ──
import DeliveryLoginPage from './pages/delivery/DeliveryLoginPage';
import DeliveryRegisterPage from './pages/delivery/DeliveryRegisterPage';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import AvailableOrders from './pages/delivery/AvailableOrders';
import ActiveDelivery from './pages/delivery/ActiveDelivery';
import CompletedDeliveries from './pages/delivery/CompletedDeliveries';
import DeliveryEarnings from './pages/delivery/DeliveryEarnings';
import DeliveryProfile from './pages/delivery/DeliveryProfile';

// ── Components ──
import OfflineAlert from './components/OfflineAlert';

// ── Route Guards ──
const Loader = () => (
  <div className="page-loader"><div className="spinner-custom"></div></div>
);

// Customer protected route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? children : <Navigate to="/login" replace />;
};

// Admin protected route
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

// Delivery partner protected route
const DeliveryRoute = ({ children }) => {
  const { partner, loading } = useDeliveryPartner();
  if (loading) return <Loader />;
  return partner ? children : <Navigate to="/delivery-partner/login" replace />;
};

// Redirect if already logged in as customer
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return !user ? children : <Navigate to="/" replace />;
};

// Redirect if already logged in as delivery partner
const DPGuestRoute = ({ children }) => {
  const { partner, loading } = useDeliveryPartner();
  if (loading) return <Loader />;
  return !partner ? children : <Navigate to="/delivery-partner/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <DeliveryPartnerProvider>
          <Router>
            <OfflineAlert />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: { borderRadius: '12px', fontWeight: '500', fontSize: '0.9rem' },
                success: { style: { background: '#e8f5e9', color: '#1b5e20', border: '1px solid #4caf50' } },
                error: { style: { background: '#ffebee', color: '#c62828', border: '1px solid #ef5350' } }
              }}
            />
            <Routes>

              {/* ══ PUBLIC CUSTOMER ROUTES ══ */}
              <Route path="/" element={<HomePage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />

              {/* Customer Auth */}
              <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

              {/* Customer Protected */}
              <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />

              {/* ══ ADMIN ROUTES ══ */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
              <Route path="/admin/delivery-partners" element={<AdminRoute><AdminDeliveryPartners /></AdminRoute>} />
              <Route path="/admin/coupons" element={<AdminRoute><AdminCoupons /></AdminRoute>} />
              <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />

              {/* ══ DELIVERY PARTNER ROUTES ══ */}
              <Route path="/delivery-partner/login" element={<DPGuestRoute><DeliveryLoginPage /></DPGuestRoute>} />
              <Route path="/delivery-partner/register" element={<DPGuestRoute><DeliveryRegisterPage /></DPGuestRoute>} />
              <Route path="/delivery-partner/dashboard" element={<DeliveryRoute><DeliveryDashboard /></DeliveryRoute>} />
              <Route path="/delivery-partner/available" element={<DeliveryRoute><AvailableOrders /></DeliveryRoute>} />
              <Route path="/delivery-partner/active" element={<DeliveryRoute><ActiveDelivery /></DeliveryRoute>} />
              <Route path="/delivery-partner/completed" element={<DeliveryRoute><CompletedDeliveries /></DeliveryRoute>} />
              <Route path="/delivery-partner/earnings" element={<DeliveryRoute><DeliveryEarnings /></DeliveryRoute>} />
              <Route path="/delivery-partner/profile" element={<DeliveryRoute><DeliveryProfile /></DeliveryRoute>} />

              {/* 404 */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </DeliveryPartnerProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
