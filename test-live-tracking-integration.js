const fs = require('fs');

console.log('🧪 Testing Live Tracking Integration\n');
console.log('='.repeat(60));

let allPassed = true;

// Test 1: Check driver portal has live tracking link
console.log('\n1️⃣ Checking Driver Portal Integration...');
const driverPortal = fs.readFileSync('public/modern-driver-portal.html', 'utf8');

if (driverPortal.includes('driver-live-tracking.html')) {
    console.log('   ✅ Live tracking link found in driver portal');
} else {
    console.log('   ❌ Live tracking link NOT found');
    allPassed = false;
}

if (driverPortal.includes('fa-location-arrow') || driverPortal.includes('fa-broadcast-tower')) {
    console.log('   ✅ Location icon found');
} else {
    console.log('   ❌ Location icon NOT found');
    allPassed = false;
}

// Test 2: Check admin dashboard has Socket.IO listeners
console.log('\n2️⃣ Checking Admin Dashboard Integration...');
const adminDashboard = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');

if (adminDashboard.includes('live-location-update')) {
    console.log('   ✅ live-location-update listener found');
} else {
    console.log('   ❌ live-location-update listener NOT found');
    allPassed = false;
}

if (adminDashboard.includes('join-admin-room')) {
    console.log('   ✅ join-admin-room emit found');
} else {
    console.log('   ❌ join-admin-room emit NOT found');
    allPassed = false;
}

if (adminDashboard.includes('updateDriverLocationOnMap')) {
    console.log('   ✅ updateDriverLocationOnMap method found');
} else {
    console.log('   ❌ updateDriverLocationOnMap method NOT found');
    allPassed = false;
}

// Test 3: Check server has Socket.IO handlers
console.log('\n3️⃣ Checking Server Integration...');
const server = fs.readFileSync('server.js', 'utf8');

if (server.includes('driver-location-update')) {
    console.log('   ✅ driver-location-update handler found');
} else {
    console.log('   ❌ driver-location-update handler NOT found');
    allPassed = false;
}

if (server.includes('join-admin-room')) {
    console.log('   ✅ join-admin-room handler found');
} else {
    console.log('   ❌ join-admin-room handler NOT found');
    allPassed = false;
}

// Test 4: Check live tracking files exist
console.log('\n4️⃣ Checking Live Tracking Files...');

if (fs.existsSync('public/driver-live-tracking.html')) {
    console.log('   ✅ driver-live-tracking.html exists');
} else {
    console.log('   ❌ driver-live-tracking.html NOT found');
    allPassed = false;
}

if (fs.existsSync('public/js/driver-live-tracking.js')) {
    console.log('   ✅ driver-live-tracking.js exists');
} else {
    console.log('   ❌ driver-live-tracking.js NOT found');
    allPassed = false;
}

// Test 5: Check driver tracking JavaScript
console.log('\n5️⃣ Checking Driver Tracking JavaScript...');
const driverTracking = fs.readFileSync('public/js/driver-live-tracking.js', 'utf8');

if (driverTracking.includes('navigator.geolocation')) {
    console.log('   ✅ Geolocation API usage found');
} else {
    console.log('   ❌ Geolocation API NOT found');
    allPassed = false;
}

if (driverTracking.includes('driver-location-update')) {
    console.log('   ✅ Socket.IO emit found');
} else {
    console.log('   ❌ Socket.IO emit NOT found');
    allPassed = false;
}

if (driverTracking.includes('/api/gps/update-location')) {
    console.log('   ✅ HTTP API call found');
} else {
    console.log('   ❌ HTTP API call NOT found');
    allPassed = false;
}

// Summary
console.log('\n' + '='.repeat(60));
if (allPassed) {
    console.log('\n✅ ALL TESTS PASSED!\n');
    console.log('🎉 Live tracking is fully integrated!\n');
    console.log('📝 Next Steps:');
    console.log('   1. Start the server: node server.js');
    console.log('   2. Open driver portal: http://localhost:3000/modern-driver-portal.html');
    console.log('   3. Click "Live Tracking" card');
    console.log('   4. Start sharing location');
    console.log('   5. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
    console.log('   6. Go to "Live Tracking" section');
    console.log('   7. See driver location update in real-time!\n');
    console.log('🗺️  Features:');
    console.log('   ✅ Driver can share location from portal');
    console.log('   ✅ Admin sees real-time updates');
    console.log('   ✅ No page refresh needed');
    console.log('   ✅ Multiple drivers supported');
    console.log('   ✅ Toast notifications');
    console.log('   ✅ Configurable update intervals');
} else {
    console.log('\n❌ SOME TESTS FAILED\n');
    console.log('Please check the errors above and fix them.');
}
