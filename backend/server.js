import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

// Import models
import Product from './models/Product.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';
import User from './models/User.js';

// Import middleware
import { authenticateToken, optionalAuth, generateToken } from './middleware/auth.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vibe-commerce';

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    initializeProducts();
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// Mock products data
const mockProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 79.99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
    description: "Premium wireless headphones with noise cancellation",
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 199.99,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
    description: "Track your fitness and stay connected",
  },
  {
    id: 3,
    name: "Laptop Stand",
    price: 49.99,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop",
    description: "Ergonomic aluminum laptop stand",
  },
  {
    id: 4,
    name: "Mechanical Keyboard",
    price: 129.99,
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&h=500&fit=crop",
    description: "RGB mechanical gaming keyboard",
  },
  {
    id: 5,
    name: "Wireless Mouse",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop",
    description: "Precision wireless mouse for work and gaming",
  },
  {
    id: 6,
    name: "USB-C Hub",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=500&h=500&fit=crop",
    description: "7-in-1 USB-C hub with multiple ports",
  },
  {
    id: 7,
    name: "Phone Case",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=500&h=500&fit=crop",
    description: "Premium protective phone case",
  },
  {
    id: 8,
    name: "Desk Lamp",
    price: 44.99,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&h=500&fit=crop",
    description: "LED desk lamp with adjustable brightness",
  },
];

// Initialize products in database
async function initializeProducts() {
  try {
    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      await Product.insertMany(mockProducts);
      console.log('✅ Mock products initialized in database');
    }
  } catch (error) {
    console.error('❌ Error initializing products:', error);
  }
}

// API Routes

// GET /api/products - Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().select('-__v').sort({ id: 1 });
    res.json({
      success: true,
      data: products,
      message: 'Products fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// POST /api/cart - Add item to cart
app.post('/api/cart', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user._id.toString(); // Now guaranteed to exist

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if product exists
    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if item already exists in cart
    const existingCartItem = await Cart.findOne({ productId, userId });

    if (existingCartItem) {
      // Update existing item
      existingCartItem.quantity += parseInt(quantity);
      await existingCartItem.save();
      
      res.json({
        success: true,
        message: 'Cart updated successfully',
        data: {
          productId,
          quantity: existingCartItem.quantity,
          cartItemId: existingCartItem._id
        }
      });
    } else {
      // Add new item
      const newCartItem = new Cart({
        productId,
        quantity: parseInt(quantity),
        userId
      });
      
      await newCartItem.save();
      
      res.json({
        success: true,
        message: 'Item added to cart successfully',
        data: {
          productId,
          quantity: parseInt(quantity),
          cartItemId: newCartItem._id
        }
      });
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to cart',
      error: error.message
    });
  }
});

// GET /api/cart - Get cart items with total
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id.toString(); // Now guaranteed to exist
    
    const cartItems = await Cart.find({ userId });
    
    // Get product details for each cart item
    const cartWithProducts = await Promise.all(
      cartItems.map(async (cartItem) => {
        const product = await Product.findOne({ id: cartItem.productId });
        if (product) {
          return {
            cartItemId: cartItem._id,
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            description: product.description,
            quantity: cartItem.quantity
          };
        }
        return null;
      })
    );

    // Filter out null values (products not found)
    const validCartItems = cartWithProducts.filter(item => item !== null);
    
    const total = validCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = validCartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      data: {
        items: validCartItems,
        total: parseFloat(total.toFixed(2)),
        itemCount
      },
      message: 'Cart fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart',
      error: error.message
    });
  }
});

// DELETE /api/cart/:id - Remove item from cart
app.delete('/api/cart/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id.toString(); // Now guaranteed to exist

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Cart item ID is required'
      });
    }

    const deletedItem = await Cart.findOneAndDelete({ _id: id, userId });

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    res.json({
      success: true,
      message: 'Item removed from cart successfully'
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: error.message
    });
  }
});

// POST /api/checkout - Process checkout and create order
app.post('/api/checkout', authenticateToken, async (req, res) => {
  try {
    const { cartItems, customerName, customerEmail } = req.body;
    const userId = req.user._id.toString(); // Now guaranteed to exist

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart items are required'
      });
    }

    if (!customerName || !customerEmail) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and email are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Calculate total and prepare order items
    const orderItems = cartItems.map(item => ({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderId = uuidv4();

    // Create order
    const newOrder = new Order({
      orderId,
      customerName,
      customerEmail,
      items: orderItems,
      total: parseFloat(total.toFixed(2)),
      userId
    });

    await newOrder.save();

    // Clear cart after successful checkout
    await Cart.deleteMany({ userId });

    res.json({
      success: true,
      message: 'Checkout completed successfully',
      data: {
        orderId,
        customerName,
        customerEmail,
        items: orderItems,
        total: parseFloat(total.toFixed(2)),
        timestamp: new Date().toLocaleString(),
        status: 'completed'
      }
    });
  } catch (error) {
    console.error('Error processing checkout:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process checkout',
      error: error.message
    });
  }
});

// GET /api/orders - Get order history (bonus feature)
app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id.toString(); // Now guaranteed to exist
    
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .select('-__v');

    const formattedOrders = orders.map(order => ({
      id: order.orderId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      total: order.total,
      items: order.items,
      timestamp: order.createdAt.toLocaleString(),
      status: order.status
    }));

    res.json({
      success: true,
      data: formattedOrders,
      message: 'Orders fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
});

// Authentication Routes

// POST /api/auth/signup - User registration
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email ? 'Email already registered' : 'Username already taken'
      });
    }

    // Create new user
    const user = new User({ username, email, password });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// POST /api/auth/login - User login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// GET /api/auth/me - Get current user profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user: req.user.toJSON()
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile',
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    res.json({
      success: true,
      message: 'Server is running',
      data: {
        status: 'healthy',
        database: dbStatus,
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      error: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`🗄️  Database: ${MONGODB_URI}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  try {
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});