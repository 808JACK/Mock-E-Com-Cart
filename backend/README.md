# Vibe Commerce Backend API

A Node.js/Express backend API for the Vibe Commerce shopping cart application with MongoDB database persistence.

## Features

- **Product Management**: Get list of mock products with MongoDB storage
- **Cart Operations**: Add, remove, and view cart items with persistence
- **Checkout Process**: Process orders with customer information validation
- **Database Persistence**: MongoDB with Mongoose ODM for data modeling
- **Error Handling**: Comprehensive error handling and validation
- **CORS Support**: Cross-origin requests enabled for frontend integration

## API Endpoints

### Products
- `GET /api/products` - Get all available products

### Cart Management
- `GET /api/cart` - Get current cart items with total
- `POST /api/cart` - Add item to cart
  ```json
  {
    "productId": 1,
    "quantity": 2
  }
  ```
- `DELETE /api/cart/:id` - Remove item from cart (using MongoDB _id)

### Checkout
- `POST /api/checkout` - Process checkout and create order
  ```json
  {
    "cartItems": [
      {
        "id": 1,
        "name": "Product Name",
        "price": 29.99,
        "quantity": 2
      }
    ],
    "customerName": "John Doe",
    "customerEmail": "john@example.com"
  }
  ```

### Orders (Bonus)
- `GET /api/orders` - Get order history

### Health Check
- `GET /api/health` - Server and database health status

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the backend directory:
   ```env
   PORT=3001
   MONGODB_URI=mongodb://localhost:27017/vibe-commerce
   NODE_ENV=development
   ```

3. **Start MongoDB**
   - **Local MongoDB**: Make sure MongoDB is running on your system
   - **MongoDB Atlas**: Update MONGODB_URI with your Atlas connection string

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:3001`

5. **Start Production Server**
   ```bash
   npm start
   ```

## Database Schema

### Product Model
```javascript
{
  id: Number (unique),
  name: String,
  price: Number,
  image: String,
  description: String,
  timestamps: true
}
```

### Cart Model
```javascript
{
  productId: Number,
  quantity: Number,
  userId: String (default: 'guest'),
  timestamps: true
}
```

### Order Model
```javascript
{
  orderId: String (UUID),
  customerName: String,
  customerEmail: String,
  items: [{
    productId: Number,
    name: String,
    price: Number,
    quantity: Number
  }],
  total: Number,
  status: String (enum),
  userId: String,
  timestamps: true
}
```

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **CORS** - Cross-origin resource sharing
- **UUID** - Unique identifier generation
- **dotenv** - Environment variable management

## Error Handling

All endpoints return consistent JSON responses:

**Success Response:**
```json
{
  "success": true,
  "data": {...},
  "message": "Operation completed successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Development Notes

- Mock products are automatically seeded into MongoDB on first run
- Server supports hot reloading with `--watch` flag in development
- All cart operations are persistent across server restarts
- Orders are stored with full customer and item details
- Database connection is automatically managed with graceful shutdown
- Unique indexes prevent duplicate cart items per user

## MongoDB Connection

The application connects to MongoDB using the connection string in `.env`. On successful connection:
- Mock products are automatically initialized
- All collections are created with proper schemas
- Indexes are applied for optimal performance

## Testing the API

You can test the API endpoints using tools like:
- Postman
- curl commands
- Thunder Client (VS Code extension)
- Or the provided frontend application