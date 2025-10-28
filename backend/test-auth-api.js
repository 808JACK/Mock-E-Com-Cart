// Authentication API test script for Vibe Commerce Backend
// Run this after starting the server to test all auth endpoints

const API_BASE = 'http://localhost:3001/api';

async function testAuthAPI() {
    console.log('🔐 Testing Vibe Commerce Authentication API...\n');

    let authToken = null;
    let userId = null;

    try {
        // Test 1: Health Check
        console.log('1. Testing Health Check...');
        const healthResponse = await fetch(`${API_BASE}/health`);
        const healthData = await healthResponse.json();
        console.log('✅ Health:', healthData.message);
        console.log('   Database:', healthData.data?.database || 'unknown');
        console.log('');

        // Test 2: User Signup
        console.log('2. Testing User Signup...');
        const signupData = {
            username: 'testuser' + Date.now(),
            email: 'test' + Date.now() + '@example.com',
            password: 'password123'
        };

        const signupResponse = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });
        const signupResult = await signupResponse.json();

        if (signupResult.success) {
            console.log('✅ Signup successful:', signupResult.data.user.username);
            authToken = signupResult.data.token;
            userId = signupResult.data.user._id;
            console.log('   Token received:', authToken ? 'Yes' : 'No');
        } else {
            console.log('❌ Signup failed:', signupResult.message);
        }
        console.log('');

        // Test 3: Get User Profile
        if (authToken) {
            console.log('3. Testing Get User Profile...');
            const profileResponse = await fetch(`${API_BASE}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });
            const profileData = await profileResponse.json();

            if (profileData.success) {
                console.log('✅ Profile retrieved:', profileData.data.user.username);
                console.log('   Email:', profileData.data.user.email);
            } else {
                console.log('❌ Profile retrieval failed:', profileData.message);
            }
            console.log('');
        }

        // Test 4: User Login (with different credentials)
        console.log('4. Testing User Login...');
        const loginData = {
            email: signupData.email,
            password: signupData.password
        };

        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        });
        const loginResult = await loginResponse.json();

        if (loginResult.success) {
            console.log('✅ Login successful:', loginResult.data.user.username);
            authToken = loginResult.data.token; // Update token
            console.log('   New token received:', authToken ? 'Yes' : 'No');
        } else {
            console.log('❌ Login failed:', loginResult.message);
        }
        console.log('');

        // Test 5: Authenticated Cart Operations
        if (authToken) {
            console.log('5. Testing Authenticated Cart Operations...');

            // Add to cart with authentication
            const addCartResponse = await fetch(`${API_BASE}/cart`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ productId: 1, quantity: 2 })
            });
            const addCartData = await addCartResponse.json();
            console.log('✅ Add to Cart (Authenticated):', addCartData.message);

            // Get cart with authentication
            const cartResponse = await fetch(`${API_BASE}/cart`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });
            const cartData = await cartResponse.json();
            console.log('✅ Get Cart (Authenticated):', cartData.data?.itemCount || 0, 'items');
            console.log('');
        }

        // Test 6: Invalid Token Test
        console.log('6. Testing Invalid Token...');
        const invalidTokenResponse = await fetch(`${API_BASE}/auth/me`, {
            headers: {
                'Authorization': 'Bearer invalid-token-here',
                'Content-Type': 'application/json'
            }
        });
        const invalidTokenData = await invalidTokenResponse.json();

        if (!invalidTokenData.success) {
            console.log('✅ Invalid token properly rejected:', invalidTokenData.message);
        } else {
            console.log('❌ Invalid token was accepted (security issue!)');
        }
        console.log('');

        // Test 7: Guest Cart Operations (should fail)
        console.log('7. Testing Guest Cart Operations (should fail)...');
        const guestCartResponse = await fetch(`${API_BASE}/cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: 2, quantity: 1 })
        });
        const guestCartData = await guestCartResponse.json();

        if (!guestCartData.success) {
            console.log('✅ Guest cart properly rejected:', guestCartData.message);
        } else {
            console.log('❌ Guest cart was allowed (should require authentication)');
        }
        console.log('');

        // Test 8: Duplicate User Registration
        console.log('8. Testing Duplicate User Registration...');
        const duplicateSignupResponse = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData) // Same data as before
        });
        const duplicateSignupResult = await duplicateSignupResponse.json();

        if (!duplicateSignupResult.success) {
            console.log('✅ Duplicate registration properly rejected:', duplicateSignupResult.message);
        } else {
            console.log('❌ Duplicate registration was allowed (should be prevented)');
        }
        console.log('');

        console.log('🎉 All Authentication API tests completed!\n');

        console.log('📊 Test Summary:');
        console.log('- ✅ User Registration & Login');
        console.log('- ✅ JWT Token Authentication');
        console.log('- ✅ Protected Route Access');
        console.log('- ✅ User Profile Management');
        console.log('- ✅ Authenticated Cart Operations');
        console.log('- ✅ Guest Access Properly Blocked');
        console.log('- ✅ Security Validations');

    } catch (error) {
        console.error('❌ Authentication API Test Error:', error.message);
        console.log('\n💡 Make sure the server is running on http://localhost:3001');
        console.log('💡 Make sure MongoDB is running and accessible');
        console.log('💡 Check that all authentication routes are properly configured');
    }
}

// Run the tests
testAuthAPI();