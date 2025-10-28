# ShopKaro - Full Stack E-Commerce Cart

A complete full-stack shopping cart application built for Vibe Commerce internship screening. Features a React frontend with Node.js/Express backend, MongoDB database, and **complete user authentication system**.

## 📱 Application Screenshots

### 1. Dashboard - Product Catalog
![Dashboard](./images/image.png)
*Main product dashboard with authentication system and product grid*

### 2. Shopping Cart
![Cart](./images/Screenshot%202025-10-28%20222554.png)
*Protected shopping cart showing user-specific items with quantity controls*

### 3. Checkout Process
![Checkout](./images/Screenshot%202025-10-28%20222604.png)
*Secure checkout form with authenticated user data pre-filled*

### 4. Order Confirmation
![Order Confirmed](./images/Screenshot%202025-10-28%20222620.png)
*Order confirmation receipt with unique order ID and transaction details*

### 5. Order History
![Order History](./images/Screenshot%202025-10-28%20222628.png)
*Personal order history displaying all user's completed orders*

## 🎥 Demo Video

**Demo Video**: [Watch on Google Drive](https://drive.google.com/file/d/12MQlvAdjwwvULxSslwIMu_rKLrlXs5c9/view?usp=drive_link)

- Product browsing and cart management
- Complete checkout flow
- Order history and management
- Error handling demonstration
- Mobile responsiveness showcase

## 🚀 Project Overview

This project demonstrates a complete e-commerce cart flow including:
- **🔐 User Authentication** - Complete login/signup system with JWT tokens
- **🛒 Protected Shopping Cart** - Authentication required for all cart operations
- **📦 Live Product Catalog** with MongoDB integration
- **💳 Secure Checkout Flow** - User-specific order processing
- **📋 Personal Order History** - Individual user order tracking
- **📱 Responsive Design** for all device types
- **⚡ Error Handling & Recovery** with user-friendly feedback
- **🔄 Real-time Updates** with database persistence



## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn**

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd vibe-commerce
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file with JWT secret
echo "PORT=3001
MONGODB_URI=mongodb://localhost:27017/vibe-commerce
NODE_ENV=development
JWT_SECRET=vibe-commerce-super-secret-jwt-key-change-in-production" > .env

# Start MongoDB (if local)
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Start backend server
npm run dev
```

### 3. Frontend Setup
```bash
# In project root
npm install

# Start frontend development server
npm run dev
```

### 4. Verify Setup
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **API Test**: `cd backend && node test-api.js`
- **Auth Test**: `cd backend && node test-auth-api.js`

## 📋 Features Implemented

### ✅ Core Requirements
- **🔐 User Authentication**: Complete login/signup system
- **📦 Product Grid**: 8 mock products with images, names, prices
- **🛒 Protected Shopping Cart**: Authentication-required cart operations
- **💳 Secure Checkout**: User-specific order processing
- **📄 Receipt Generation**: Order confirmation with user details
- **📱 Responsive Design**: Mobile, tablet, desktop optimized

### ✅ Authentication API Endpoints
- `POST /api/auth/signup` - User registration with validation
- `POST /api/auth/login` - User login with JWT token
- `GET /api/auth/me` - Get current user profile (protected)

### ✅ Protected Backend API Endpoints
- `GET /api/products` - Fetch product catalog (public)
- `POST /api/cart` - Add item (🔒 **AUTH REQUIRED**)
- `GET /api/cart` - Get user's cart (🔒 **AUTH REQUIRED**)
- `DELETE /api/cart/:id` - Remove cart item (🔒 **AUTH REQUIRED**)
- `POST /api/checkout` - Process order (🔒 **AUTH REQUIRED**)
- `GET /api/orders` - User's order history (🔒 **AUTH REQUIRED**)
- `GET /api/health` - System health check (public)

### ✅ Bonus Features Implemented
- **🔐 Complete Authentication System**: JWT-based user auth
- **🛡️ Route Protection**: All cart/order operations require login
- **👤 User Isolation**: Personal cart and order data
- **✨ MongoDB Persistence**: Full database integration with Mongoose
- **✨ Password Security**: bcrypt hashing with salt rounds
- **✨ Error Handling**: Comprehensive error boundaries and user feedback
- **✨ Order History**: Personal order tracking and management
- **✨ Loading States**: Skeleton loading and progress indicators
- **✨ Toast Notifications**: Real-time user feedback
- **✨ Data Validation**: Input validation and sanitization
- **✨ Health Monitoring**: API health checks and status reporting

## 🎨 UI Components & Features

### Authentication Components
- **🔐 LoginModal**: User login form with validation
- **📝 SignupModal**: User registration with password strength
- **👤 User Dropdown**: Profile menu with logout option
- **🔒 Auth Guards**: Login prompts for protected actions

### Core Components
- **📊 Header**: Navigation with user profile and cart counter
- **🛍️ ProductCard**: Product display with protected add-to-cart
- **🛒 CartDrawer**: Protected cart with user-specific items
- **💳 CheckoutModal**: Pre-filled user checkout form
- **📄 ReceiptModal**: Order confirmation with user details
- **📋 OrderHistoryModal**: Personal order history viewer

### Advanced Features
- **🛡️ Authentication Flow**: Seamless login/signup experience
- **🚫 Access Control**: Login required for cart operations
- **⚡ Error Boundary**: Graceful error handling and recovery
- **⏳ Loading States**: Skeleton loaders and spinners
- **🔔 Toast System**: Success/error notifications
- **📱 Responsive Grid**: Adaptive product layout
- **🔄 Live/Offline Toggle**: Switch between API and mock data



## 🧪 Testing

### Backend API Testing
```bash
cd backend
# Test general API functionality
node test-api.js

# Test authentication system
node test-auth-api.js
```

### Manual Testing Checklist
#### Authentication Flow
- [ ] User can sign up with username, email, password
- [ ] User can login with email and password
- [ ] Invalid credentials are rejected
- [ ] Duplicate registrations are prevented
- [ ] User profile displays correctly
- [ ] Logout clears authentication

#### Protected Cart Operations
- [ ] Products load from MongoDB (public)
- [ ] Add to cart requires login
- [ ] Cart shows user-specific items
- [ ] Remove items requires authentication
- [ ] Cart totals calculate correctly
- [ ] Guest users cannot access cart

#### Checkout & Orders
- [ ] Checkout requires authentication
- [ ] Order form pre-fills user data
- [ ] Order appears in personal history
- [ ] Orders are user-specific
- [ ] Receipt shows correct details

#### Security & UX
- [ ] JWT tokens work correctly
- [ ] Invalid tokens are rejected
- [ ] Error handling works gracefully
- [ ] Responsive design functions
- [ ] Toast notifications appear
- [ ] Loading states display properly





## 🔐 Authentication System

### User Registration & Login
- **Signup**: Username (3-30 chars), email validation, password (6+ chars)
- **Login**: Email and password authentication
- **Security**: bcrypt password hashing, JWT token generation
- **Validation**: Duplicate prevention, input sanitization

### Protected Operations
All cart and order operations require authentication:

| Operation | Auth Required | Guest Access |
|-----------|---------------|--------------|
| View Products | ❌ No | ✅ Allowed |
| Add to Cart | ✅ Yes | ❌ Blocked |
| View Cart | ✅ Yes | ❌ Blocked |
| Remove from Cart | ✅ Yes | ❌ Blocked |
| Checkout | ✅ Yes | ❌ Blocked |
| Order History | ✅ Yes | ❌ Blocked |

### JWT Token Management
- **Expiry**: 7 days from login
- **Storage**: localStorage (frontend)
- **Validation**: Middleware checks on every protected request
- **Cleanup**: Automatic removal on logout/expiry

### User Experience
- **Seamless Flow**: Login prompts appear when authentication needed
- **Pre-filled Forms**: User data auto-populates in checkout
- **Personal Data**: Each user sees only their cart and orders
- **Security Feedback**: Clear messages for auth errors

## 📄 License

MIT License - Built for Vibe Commerce Internship Application
