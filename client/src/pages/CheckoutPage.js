import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackButton from '../components/BackButton';
import DeliveryChecker from '../components/DeliveryChecker';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, paymentAPI, addressAPI, couponAPI } from '../services/api';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '', phone: user?.phone || '',
    addressLine1: '', addressLine2: '', city: '', state: 'Tamil Nadu',
    pincode: '', landmark: '', addressType: 'home'
  });
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [deliveryOk, setDeliveryOk] = useState(null);

  const deliveryCharge = cart.totalAmount >= 299 ? 0 : 40;
  const discount = couponData?.discount || 0;
  const total = cart.totalAmount + deliveryCharge - discount;

  useEffect(() => {
    if (!cart.items || cart.items.length === 0) {
      navigate('/cart');
      return;
    }
    addressAPI.getAll().then(r => {
      setAddresses(r.data.addresses);
      const def = r.data.addresses.find(a => a.isDefault);
      if (def) setSelectedAddress(def);
    }).catch(() => {});
  }, [cart, navigate]);

  const handleDeliveryResult = (result) => {
    setDeliveryOk(result.isDeliverable);
    if (!result.isDeliverable) {
      toast.error('Delivery not available to your location');
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await couponAPI.validate({ code: couponCode, orderAmount: cart.totalAmount });
      setCouponData(res.data);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setCouponData(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const saveNewAddress = async () => {
    if (!newAddress.fullName || !newAddress.phone || !newAddress.addressLine1 || !newAddress.city || !newAddress.pincode) {
      toast.error('Please fill all required address fields');
      return;
    }
    try {
      const res = await addressAPI.create(newAddress);
      setAddresses(prev => [...prev, res.data.address]);
      setSelectedAddress(res.data.address);
      setShowNewAddress(false);
      toast.success('Address saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const loadRazorpay = () => {
    return new Promise(resolve => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    if (!navigator.onLine) { toast.error('No internet connection!'); return; }

    setPlacing(true);
    try {
      const orderRes = await orderAPI.create({
        shippingAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          addressLine1: selectedAddress.addressLine1,
          addressLine2: selectedAddress.addressLine2,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
          landmark: selectedAddress.landmark
        },
        paymentMethod,
        couponCode: couponData ? couponCode : '',
        deliveryNotes
      });

      const order = orderRes.data.order;

      if (paymentMethod === 'cod') {
        await clearCart();
        navigate('/payment-success', { state: { order, paymentMethod: 'cod' } });
        return;
      }

      // Razorpay
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load'); setPlacing(false); return; }

      const payRes = await paymentAPI.createOrder({ orderId: order._id });
      const { razorpayOrder, key } = payRes.data;

      const options = {
        key,
        amount: razorpayOrder.amount,
        currency: 'INR',
        name: 'Fresh Grocery Shop',
        description: `Order #${order.orderId}`,
        image: '🥦',
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await paymentAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order._id
            });
            await clearCart();
            navigate('/payment-success', { state: { order, paymentMethod: 'razorpay' } });
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: { name: user?.name, email: user?.email, contact: user?.phone },
        theme: { color: '#2e7d32' },
        modal: { ondismiss: () => { setPlacing(false); toast.error('Payment cancelled'); } }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
      setPlacing(false);
    }
  };

  return (
    <>
      <Navbar />
      <BackButton to="/cart" label="Back to Cart" />
      <div className="container py-5">
        <h2 className="fw-bold mb-4"><i className="bi bi-bag-check me-2 text-success"></i>Checkout</h2>

        {/* Steps */}
        <div className="d-flex gap-2 mb-5 flex-wrap">
          {[
            { n: 1, label: 'Delivery Address' },
            { n: 2, label: 'Payment Method' },
            { n: 3, label: 'Review & Place Order' }
          ].map(s => (
            <div key={s.n} className={`checkout-step flex-grow-1 ${step === s.n ? 'step-active' : step > s.n ? 'step-completed' : 'step-inactive'}`}
              style={{ background: step === s.n ? '#e8f5e9' : step > s.n ? '#f1f8e9' : '#f8f9fa', cursor: step > s.n ? 'pointer' : 'default' }}
              onClick={() => step > s.n && setStep(s.n)}>
              <div className={`step-number ${step === s.n ? 'step-active' : step > s.n ? 'step-completed' : 'step-inactive'}`}>
                {step > s.n ? <i className="bi bi-check"></i> : s.n}
              </div>
              <span className="fw-semibold">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-lg-8">

            {/* Step 1: Address */}
            {step === 1 && (
              <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">📍 Delivery Address</h5>

                {/* Delivery Check */}
                <div className="mb-4 p-3 rounded-3" style={{ background: '#f1f8e9' }}>
                  <p className="fw-semibold mb-2">Check if we deliver to your location:</p>
                  <DeliveryChecker onResult={handleDeliveryResult} />
                </div>

                {deliveryOk === false && (
                  <div className="alert alert-warning">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    <strong>Delivery Not Available</strong> — Delivery is currently available only within 3 KM radius.
                    Your location is outside our delivery area. Please visit our shop directly or contact our staff.
                    <div className="d-flex gap-2 mt-2 flex-wrap">
                      <a href="tel:+919876543210" className="btn btn-sm btn-warning">
                        <i className="bi bi-telephone me-1"></i>Call Shop
                      </a>
                      <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer"
                        className="btn btn-sm" style={{ background: '#25d366', color: 'white' }}>
                        <i className="bi bi-whatsapp me-1"></i>WhatsApp
                      </a>
                      <button className="btn btn-sm btn-outline-secondary">
                        <i className="bi bi-shop me-1"></i>Store Pickup
                      </button>
                    </div>
                  </div>
                )}

                {/* Saved Addresses */}
                {addresses.length > 0 && (
                  <div className="mb-4">
                    <h6 className="fw-semibold mb-3">Saved Addresses</h6>
                    <div className="row g-3">
                      {addresses.map(addr => (
                        <div key={addr._id} className="col-md-6">
                          <div className={`p-3 rounded-3 border-2 cursor-pointer ${selectedAddress?._id === addr._id ? 'border-success bg-light' : 'border'}`}
                            style={{ cursor: 'pointer', borderColor: selectedAddress?._id === addr._id ? '#4caf50' : undefined }}
                            onClick={() => setSelectedAddress(addr)}>
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <span className="badge bg-success me-2">{addr.addressType}</span>
                                {addr.isDefault && <span className="badge bg-warning text-dark">Default</span>}
                              </div>
                              {selectedAddress?._id === addr._id && <i className="bi bi-check-circle-fill text-success"></i>}
                            </div>
                            <p className="fw-semibold mb-1 mt-2">{addr.fullName}</p>
                            <p className="text-muted small mb-0">
                              {addr.addressLine1}, {addr.addressLine2 && addr.addressLine2 + ', '}
                              {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            <p className="text-muted small mb-0">📞 {addr.phone}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Address Form */}
                <button className="btn btn-outline-success rounded-pill mb-3"
                  onClick={() => setShowNewAddress(!showNewAddress)}>
                  <i className="bi bi-plus-circle me-2"></i>
                  {showNewAddress ? 'Cancel' : 'Add New Address'}
                </button>

                {showNewAddress && (
                  <div className="p-4 rounded-3" style={{ background: '#f8f9fa' }}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Full Name *</label>
                        <input className="form-control" value={newAddress.fullName}
                          onChange={e => setNewAddress({ ...newAddress, fullName: e.target.value })} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Phone *</label>
                        <input className="form-control" value={newAddress.phone}
                          onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })} />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold">Address Line 1 *</label>
                        <input className="form-control" placeholder="House/Flat No., Street"
                          value={newAddress.addressLine1}
                          onChange={e => setNewAddress({ ...newAddress, addressLine1: e.target.value })} />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold">Address Line 2</label>
                        <input className="form-control" placeholder="Area, Colony (optional)"
                          value={newAddress.addressLine2}
                          onChange={e => setNewAddress({ ...newAddress, addressLine2: e.target.value })} />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-semibold">City *</label>
                        <input className="form-control" value={newAddress.city}
                          onChange={e => setNewAddress({ ...newAddress, city: e.target.value })} />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-semibold">State *</label>
                        <input className="form-control" value={newAddress.state}
                          onChange={e => setNewAddress({ ...newAddress, state: e.target.value })} />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-semibold">Pincode *</label>
                        <input className="form-control" maxLength={6} value={newAddress.pincode}
                          onChange={e => setNewAddress({ ...newAddress, pincode: e.target.value })} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Landmark</label>
                        <input className="form-control" placeholder="Near..."
                          value={newAddress.landmark}
                          onChange={e => setNewAddress({ ...newAddress, landmark: e.target.value })} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Address Type</label>
                        <select className="form-select" value={newAddress.addressType}
                          onChange={e => setNewAddress({ ...newAddress, addressType: e.target.value })}>
                          <option value="home">🏠 Home</option>
                          <option value="work">🏢 Work</option>
                          <option value="other">📍 Other</option>
                        </select>
                      </div>
                      <div className="col-12">
                        <button className="btn btn-success rounded-pill px-4" onClick={saveNewAddress}>
                          <i className="bi bi-check me-2"></i>Save Address
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <button className="btn btn-success rounded-pill px-5 py-2 fw-bold"
                    onClick={() => { if (!selectedAddress) { toast.error('Select an address'); return; } setStep(2); }}
                    disabled={deliveryOk === false}>
                    Continue to Payment <i className="bi bi-arrow-right ms-2"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">💳 Payment Method</h5>

                <div className="d-flex flex-column gap-3 mb-4">
                  {[
                    { value: 'razorpay', icon: '💳', label: 'Online Payment', desc: 'UPI, GPay, PhonePe, Debit/Credit Card, Net Banking' },
                    { value: 'cod', icon: '💵', label: 'Cash on Delivery', desc: 'Pay when your order arrives' }
                  ].map(pm => (
                    <div key={pm.value}
                      className={`payment-method-card ${paymentMethod === pm.value ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod(pm.value)}>
                      <span style={{ fontSize: '1.8rem' }}>{pm.icon}</span>
                      <div className="flex-grow-1">
                        <div className="fw-bold">{pm.label}</div>
                        <div className="text-muted small">{pm.desc}</div>
                      </div>
                      <div className={`rounded-circle border-2 ${paymentMethod === pm.value ? 'bg-success border-success' : 'border'}`}
                        style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {paymentMethod === pm.value && <i className="bi bi-check text-white" style={{ fontSize: '0.8rem' }}></i>}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">🎟️ Coupon Code</label>
                  <div className="d-flex gap-2">
                    <input className="form-control" placeholder="Enter coupon code"
                      value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                    <button className="btn btn-outline-success rounded-pill px-4"
                      onClick={applyCoupon} disabled={couponLoading}>
                      {couponLoading ? 'Applying...' : 'Apply'}
                    </button>
                  </div>
                  {couponData && (
                    <div className="alert alert-success py-2 mt-2 small">
                      <i className="bi bi-check-circle me-1"></i>
                      {couponData.message} — You save ₹{couponData.discount?.toFixed(2)}
                    </div>
                  )}
                </div>

                {/* Delivery Notes */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">📝 Delivery Notes (Optional)</label>
                  <textarea className="form-control" rows={2} placeholder="Any special instructions..."
                    value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)} />
                </div>

                <div className="d-flex gap-3">
                  <button className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setStep(1)}>
                    <i className="bi bi-arrow-left me-2"></i>Back
                  </button>
                  <button className="btn btn-success rounded-pill px-5 py-2 fw-bold" onClick={() => setStep(3)}>
                    Review Order <i className="bi bi-arrow-right ms-2"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="p-4 rounded-4" style={{ background: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                <h5 className="fw-bold mb-4">📋 Review Your Order</h5>

                {/* Address */}
                <div className="mb-4 p-3 rounded-3" style={{ background: '#f1f8e9' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold mb-0">📍 Delivery Address</h6>
                    <button className="btn btn-sm btn-link text-success p-0" onClick={() => setStep(1)}>Change</button>
                  </div>
                  <p className="mb-0 text-muted">
                    <strong>{selectedAddress?.fullName}</strong> · {selectedAddress?.phone}<br />
                    {selectedAddress?.addressLine1}, {selectedAddress?.city}, {selectedAddress?.state} - {selectedAddress?.pincode}
                  </p>
                </div>

                {/* Items */}
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">🛒 Order Items</h6>
                  {cart.items?.map(item => (
                    <div key={item.product?._id} className="d-flex align-items-center gap-3 mb-2 p-2 rounded-3" style={{ background: '#f8f9fa' }}>
                      <img src={item.product?.image} alt={item.product?.name}
                        style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 8 }}
                        onError={e => { e.target.src = 'https://via.placeholder.com/50x50?text=No+Image'; }} />
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{item.product?.name}</div>
                        <div className="text-muted small">Qty: {item.quantity} × ₹{item.price}</div>
                      </div>
                      <div className="fw-bold" style={{ color: '#2e7d32' }}>₹{(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                {/* Payment */}
                <div className="mb-4 p-3 rounded-3" style={{ background: '#f1f8e9' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold mb-0">💳 Payment</h6>
                    <button className="btn btn-sm btn-link text-success p-0" onClick={() => setStep(2)}>Change</button>
                  </div>
                  <p className="mb-0 text-muted">
                    {paymentMethod === 'razorpay' ? '💳 Online Payment (Razorpay)' : '💵 Cash on Delivery'}
                  </p>
                </div>

                <div className="d-flex gap-3">
                  <button className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setStep(2)}>
                    <i className="bi bi-arrow-left me-2"></i>Back
                  </button>
                  <button className="btn fw-bold rounded-pill px-5 py-2"
                    style={{ background: 'linear-gradient(135deg, #2e7d32, #4caf50)', color: 'white' }}
                    onClick={handlePlaceOrder} disabled={placing}>
                    {placing ? (
                      <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</>
                    ) : (
                      <><i className="bi bi-bag-check me-2"></i>
                        {paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay ₹${total.toFixed(2)}`}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="col-lg-4">
            <div className="cart-summary">
              <h5 className="fw-bold mb-4">Order Summary</h5>
              {cart.items?.map(item => (
                <div key={item.product?._id} className="d-flex justify-content-between mb-2 small">
                  <span className="text-muted">{item.product?.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal</span>
                <span>₹{cart.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-success' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              {discount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Coupon Discount</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span style={{ color: '#2e7d32' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CheckoutPage;
