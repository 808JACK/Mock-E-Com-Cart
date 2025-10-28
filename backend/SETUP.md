# Quick Setup Guide - Vibe Commerce Backend

## 🚀 Quick Start (5 minutes)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Start MongoDB
Choose one option:

**Option A: Local MongoDB**
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**Option B: Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option C: MongoDB Atlas**
- Create free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
- Update `.env` with your connection string

### 3. Start the Server
```bash
npm run dev
```

### 4. Test the API
```bash
node test-api.js
```

## ✅ What You Get

- **8 Mock Products** automatically loaded into MongoDB
- **Full Cart System** with persistent storage
- **Checkout Process** with order history
- **RESTful API** with proper error handling
- **MongoDB Integration** with Mongoose ODM

## 🔗 API Endpoints

- `GET /api/products` - List all products
- `POST /api/cart` - Add item to cart
- `GET /api/cart` - Get cart with total
- `DELETE /api/cart/:id` - Remove cart item
- `POST /api/checkout` - Process order
- `GET /api/orders` - Order history
- `GET /api/health` - Health check

## 🗄️ Database Collections

- **products** - Product catalog
- **carts** - Shopping cart items
- **orders** - Completed orders

## 🛠️ Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- UUID for order IDs
- CORS for frontend integration
- Environment variables with dotenv

## 📝 Next Steps

1. Start the backend server
2. Test all endpoints work
3. Connect your React frontend
4. Deploy to your preferred platform

The backend is now ready for your Vibe Commerce assignment! 🎉