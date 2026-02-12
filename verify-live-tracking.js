// Verify live tracking system setup
const fs = require('fs');

console.log('🔍 Verifying Live Tracking System Setup\n');

// Test 1: Check dashboard JavaScript file
console.log('1️⃣ Checking dashboard JavaScript...');
const dashboardJs = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');

const dashboardChecks = {
    'ModernDashboard class': dashboardJs.includes('class ModernDashboard'),
    'Socket.IO initialization': dashboardJs.includes('this.socket = io()'),
    'live-location-update listener': dashboardJs.includes("socket.on('live-location-update'"),
    'updateDriverLocationOnMap method': dashboardJs.includes('updateDriverLocationOnMap(data)'),
    'join-admin-room emit': dashboardJs.includes("emit('join-admin-room')"),
    'Map creation (Leaflet)': dashboardJs.includes('L.map('),
    'updateVehicleOnMap method': dashboardJs.includes('updateVehicleOnMap(vehicle)'),
    'loadMonitoringData method': dashboardJs.includes('loadMonitoringData()'),
    'GPS endpoint call': dashboardJs.includes('/api/gps/all-locations')
};

Object.entries(dashboardChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

const dashboardPassed = Object.values(dashboardChecks).every(v => v);

// Test 2: Check driver portal auto-tracking
console.log('\n2️⃣ Checking driver portal auto-tracking...');
const driverPortalJs = fs.readFileSync('public/js/modern-driver-portal.js', 'utf8');

const driverChecks = {
    'AutoLocationTracking class': driverPortalJs.includes('class AutoLocationTracking'),
    'Socket.IO connection': driverPortalJs.includes('this.socket = io()'),
    'driver-location-update emit': driverPortalJs.includes("emit('driver-location-update'"),
    'Geolocation API': driverPortalJs.includes('navigator.geolocation'),
    'Auto-start tracking': driverPortalJs.includes('startTracking()'),
    'watchPosition call': driverPortalJs.includes('watchPosition('),
    'API endpoint call': driverPortalJs.includes('/api/gps/update-location')
};

Object.entries(driverChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

const driverPassed = Object.values(driverChecks).every(v => v);

// Test 3: Check server Socket.IO handlers
console.log('\n3️⃣ Checking server Socket.IO handlers...');
const serverJs = fs.readFileSync('server.js', 'utf8');

const serverChecks = {
    'Socket.IO setup': serverJs.includes('socketIo(server'),
    'driver-location-update handler': serverJs.includes("socket.on('driver-location-update'"),
    'live-location-update broadcast': serverJs.includes("emit('live-location-update'"),
    'join-admin-room handler': serverJs.includes("socket.on('join-admin-room'"),
    'GPS routes mounted': serverJs.includes("app.use('/api/gps'")
};

Object.entries(serverChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

const serverPassed = Object.values(serverChecks).every(v => v);

// Test 4: Check GPS routes
console.log('\n4️⃣ Checking GPS routes...');
const gpsRoutes = fs.readFileSync('routes/gps.js', 'utf8');

const gpsChecks = {
    'update-location endpoint': gpsRoutes.includes("router.post('/update-location'"),
    'all-locations endpoint': gpsRoutes.includes("router.get('/all-locations'"),
    'Returns drivers': gpsRoutes.includes("Driver.find("),
    'Returns vehicles': gpsRoutes.includes("Vehicle.find("),
    'Type field (driver/vehicle)': gpsRoutes.includes("type: 'driver'") && gpsRoutes.includes("type: 'vehicle'"),
    'Socket.IO emit': gpsRoutes.includes("io.emit('gps-update'")
};

Object.entries(gpsChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

const gpsPassed = Object.values(gpsChecks).every(v => v);

// Test 5: Check HTML files
console.log('\n5️⃣ Checking HTML files...');

const dashboardHtml = fs.readFileSync('public/modern-dashboard.html', 'utf8');
const driverPortalHtml = fs.readFileSync('public/modern-driver-portal.html', 'utf8');

const htmlChecks = {
    'Dashboard has Socket.IO script': dashboardHtml.includes('socket.io'),
    'Dashboard has Leaflet CSS': dashboardHtml.includes('leaflet'),
    'Dashboard has map container': dashboardHtml.includes('trackingMap'),
    'Dashboard loads modern-dashboard.js': dashboardHtml.includes('modern-dashboard.js'),
    'Driver portal has Socket.IO script': driverPortalHtml.includes('socket.io'),
    'Driver portal loads modern-driver-portal.js': driverPortalHtml.includes('modern-driver-portal.js')
};

Object.entries(htmlChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

const htmlPassed = Object.values(htmlChecks).every(v => v);

// Summary
console.log('\n' + '='.repeat(70));
console.log('📊 VERIFICATION SUMMARY');
console.log('='.repeat(70));

console.log(`\n${dashboardPassed ? '✅' : '❌'} Admin Dashboard JavaScript: ${dashboardPassed ? 'READY' : 'NEEDS FIXES'}`);
console.log(`${driverPassed ? '✅' : '❌'} Driver Portal Auto-Tracking: ${driverPassed ? 'READY' : 'NEEDS FIXES'}`);
console.log(`${serverPassed ? '✅' : '❌'} Server Socket.IO Handlers: ${serverPassed ? 'READY' : 'NEEDS FIXES'}`);
console.log(`${gpsPassed ? '✅' : '❌'} GPS Routes: ${gpsPassed ? 'READY' : 'NEEDS FIXES'}`);
console.log(`${htmlPassed ? '✅' : '❌'} HTML Files: ${htmlPassed ? 'READY' : 'NEEDS FIXES'}`);

const allPassed = dashboardPassed && driverPassed && serverPassed && gpsPassed && htmlPassed;

console.log('\n' + '='.repeat(70));
if (allPassed) {
    console.log('🎉 ALL CHECKS PASSED! System is ready for live tracking!');
} else {
    console.log('⚠️  Some checks failed. Please review the issues above.');
}
console.log('='.repeat(70));

console.log('\n📝 HOW TO TEST:');
console.log('1. Restart server: node server.js');
console.log('2. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
console.log('3. Click "Live Tracking" in sidebar');
console.log('4. Open driver portal in another tab: http://localhost:3000/modern-driver-portal.html');
console.log('5. Driver portal will AUTO-START location sharing after 2 seconds');
console.log('6. Watch admin map update in real-time!');

console.log('\n💡 WHAT YOU SHOULD SEE:');
console.log('- Admin map shows both drivers (👤 orange) and vehicles (🚛 green)');
console.log('- When driver portal opens, location updates automatically');
console.log('- Admin receives real-time updates via Socket.IO');
console.log('- Console shows: "📍 Live location update: DR001..."');
console.log('- Map markers update without page refresh');

console.log('\n🔧 TROUBLESHOOTING:');
console.log('- Hard refresh browser: Ctrl+Shift+R');
console.log('- Allow location access when browser prompts');
console.log('- Check browser console for errors');
console.log('- Check server console for location updates');
console.log('- Make sure server is running on port 3000');

console.log('\n📍 EXPECTED BEHAVIOR:');
console.log('- DR001-DR005: Drivers (should appear when they open driver portal)');
console.log('- VH001-VH005: Vehicles (static GPS data from database)');
console.log('- Live tracking updates every 10 seconds');
console.log('- Admin sees toast notification when driver starts sharing');
