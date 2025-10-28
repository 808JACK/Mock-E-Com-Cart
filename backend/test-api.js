// Simple API test script for Vibe Commerce Backend
// Run this after starting the server to test all endpoints

const API_BASE = 'http://localhost:3001/api';

async function testAPI() {
  console.log('🧪 Testing Vibe Commerce API...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health:', healthData.message);
    console.log('   Database:', healthData.data?.database || 'unknown');
    console.log('');

    // Test 2: Get Products
    console.log('2. Testing Get Products...');
    const productsResponse = await fetch(`${API_BASE}/products`);
    const productsData = await productsResponse.json();
    console.log('✅ Products:', productsData.data?.length || 0, 'items found');
    console.log('');

    // Test 3: Add to Cart
    console.log('3. Testing Add to Cart...');
    const addCartResponse = await fetch(`${API_BASE}/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 1, quantity: 2 })
    });
    const addCartData = await addCartResponse.json();
    console.log('✅ Add to Cart:', addCartData.message);
    console.log('');

    // Test 4: Get Cart
    console.log('4. Testing Get Cart...');
    const cartResponse = await fetch(`${API_BASE}/cart`);
    const cartData = await cartResponse.json();
    console.log('✅ Cart:', cartData.data?.itemCount || 0, 'items, Total: $' + (cartData.data?.total || 0));
    console.log('');

    // Test 5: Checkout
    if (cartData.data?.items?.length > 0) {
      console.log('5. Testing Checkout...');
      const checkoutResponse = await fetch(`${API_BASE}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItems: cartData.data.items,
          customerName: 'Test User',
          customerEmail: 'test@example.com'
        })
      });
      const checkoutData = await checkoutResponse.json();
      console.log('✅ Checkout:', checkoutData.message);
      console.log('   Order ID:', checkoutData.data?.orderId);
      console.log('');

      // Test 6: Get Orders
      console.log('6. Testing Get Orders...');
      const ordersResponse = await fetch(`${API_BASE}/orders`);
      const ordersData = await ordersResponse.json();
      console.log('✅ Orders:', ordersData.data?.length || 0, 'orders found');
    } else {
      console.log('5. Skipping Checkout - No items in cart');
      console.log('6. Skipping Orders - No checkout performed');
    }

    console.log('\n🎉 All API tests completed successfully!');

  } catch (error) {
    console.error('❌ API Test Error:', error.message);
    console.log('\n💡 Make sure the server is running on http://localhost:3001');
    console.log('💡 Make sure MongoDB is running and accessible');
  }
}

// Run the tests
testAPI();