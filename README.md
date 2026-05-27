# 🥦 Fresh Grocery Shop — Production MERN App

A full-stack grocery delivery web application similar to BigBasket, Blinkit, and Zepto.

---

## 🚀 HOW TO RUN ON YOUR COMPUTER (Step-by-Step)

### ✅ Prerequisites
- Node.js v18+ → https://nodejs.org
- MongoDB Atlas account → https://mongodb.com/atlas
- Razorpay account (test mode) → https://razorpay.com
- Cloudinary account → https://cloudinary.com

---

## STEP 1 — Configure Environment Variables

### Server (.env)
Edit `server/.env` and fill in your credentials:

```
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fresh-grocery-shop
JWT_SECRET=any_long_random_string_here
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
SHOP_LAT=11.0168
SHOP_LNG=76.9558
DELIVERY_RADIUS_KM=3
CLIENT_URL=http://localhost:3000
```

### Client (.env)
Edit `client/.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## STEP 2 — Install Dependencies

Open TWO terminal windows:

### Terminal 1 — Backend
```bash
cd server
npm install
```

### Terminal 2 — Frontend
```bash
cd client
npm install
```

---

## STEP 3 — Seed the Database (First Time Only)

```bash
cd server
node utils/seedData.js
```

This creates:
- ✅ Admin user: admin@freshgrocery.com / admin123
- ✅ Test customer: test@example.com / test123
- ✅ 24 sample products (fruits, vegetables, keerai)
- ✅ 3 categories

---

## STEP 4 — Start the Application

### Terminal 1 — Start Backend Server
```bash
cd server
npm run dev
```
Server runs at: http://localhost:5000

### Terminal 2 — Start Frontend
```bash
cd client
npm start
```
App opens at: http://localhost:3000

---

## 🌐 Access the Application

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Customer Website |
| http://localhost:3000/admin | Admin Dashboard |
| http://localhost:5000/api/health | API Health Check |

---

## 🔑 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@freshgrocery.com | admin123 |
| Customer | test@example.com | test123 |

---

## 📁 Project Structure

```
fresh-grocery-shop/
├── client/                    # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── ProductCard.js
│   │   │   ├── OfflineAlert.js
│   │   │   ├── DeliveryChecker.js
│   │   │   └── SkeletonCard.js
│   │   ├── context/           # React Context
│   │   │   ├── AuthContext.js
│   │   │   └── CartContext.js
│   │   ├── pages/             # All pages
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── ProductDetailPage.js
│   │   │   ├── CartPage.js
│   │   │   ├── CheckoutPage.js
│   │   │   ├── PaymentSuccessPage.js
│   │   │   ├── OrdersPage.js
│   │   │   ├── OrderDetailPage.js
│   │   │   ├── ProfilePage.js
│   │   │   ├── WishlistPage.js
│   │   │   └── admin/
│   │   │       ├── AdminLayout.js
│   │   │       ├── AdminDashboard.js
│   │   │       ├── AdminProducts.js
│   │   │       ├── AdminOrders.js
│   │   │       ├── AdminUsers.js
│   │   │       ├── AdminCoupons.js
│   │   │       └── AdminAnalytics.js
│   │   ├── services/
│   │   │   └── api.js         # Axios API calls
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── config/
│   │   └── cloudinary.js
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   ├── adminController.js
│   │   └── deliveryController.js
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   ├── models/                # MongoDB schemas
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Payment.js
│   │   ├── Wishlist.js
│   │   ├── Address.js
│   │   ├── Category.js
│   │   ├── Coupon.js
│   │   └── Notification.js
│   ├── routes/                # Express routes
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   ├── payments.js
│   │   ├── wishlist.js
│   │   ├── addresses.js
│   │   ├── coupons.js
│   │   ├── notifications.js
│   │   ├── delivery.js
│   │   ├── admin.js
│   │   └── users.js
│   ├── utils/
│   │   └── seedData.js        # Database seeder
│   ├── index.js               # Express app entry
│   ├── .env                   # Environment variables
│   └── package.json
│
└── README.md
```

---

## 🌟 Features

### Customer Features
- ✅ Register / Login with JWT
- ✅ Browse products by category (Fruits, Vegetables, Keerai)
- ✅ Search products
- ✅ Add to Cart / Remove / Update quantity
- ✅ Wishlist
- ✅ Address management
- ✅ Razorpay online payment (UPI, GPay, PhonePe, Cards)
- ✅ Cash on Delivery
- ✅ Order history & tracking
- ✅ Product reviews & ratings
- ✅ Coupon codes
- ✅ 3KM delivery radius check
- ✅ Offline detection

### Admin Features
- ✅ Dashboard with stats & charts
- ✅ Product CRUD (add/edit/delete with image upload)
- ✅ Order management & status updates
- ✅ User management (activate/deactivate)
- ✅ Coupon management
- ✅ Sales analytics

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd client
npm run build
# Deploy build/ folder to Vercel
```

### Backend → Render
1. Push code to GitHub
2. Create new Web Service on Render
3. Set environment variables
4. Deploy

### Database → MongoDB Atlas
Already configured — just update MONGODB_URI in .env

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get single product |
| POST | /api/cart | Add to cart |
| POST | /api/orders | Create order |
| POST | /api/payments/create-order | Razorpay order |
| POST | /api/payments/verify | Verify payment |
| POST | /api/delivery/check | Check delivery radius |
| GET | /api/admin/stats | Admin dashboard stats |

---

## 📞 Support

- 📱 WhatsApp: +91 98765 43210
- 📧 Email: info@freshgroceryshop.com
- 🕐 Hours: 7:00 AM – 9:00 PM

---

Made with ❤️ — Fresh Grocery Shop
