// Complete test for live tracking system
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testLiveTracking() {
    console.log('🧪 Testing Complete Live Tracking System\n');
    
    try {
        // Test 1: Check GPS endpoint returns both drivers and vehicles
        console.log('1️⃣ Testing GPS endpoint...');
        const gpsResponse = await axios.get(`${BASE_URL}/api/gps/all-locations`);
        const locations = gpsResponse.data;
        
        console.log(`   ✅ Received ${locations.length} locations`);
        
        // Count drivers vs vehicles
        const drivers = locations.filter(loc => loc.type === 'driver');
        const vehicles = locations.filter(loc => loc.type === 'vehicle');
        
        console.log(`   📍 Drivers: ${drivers.length}`);
        console.log(`   🚛 Vehicles: ${vehicles.length}`);
        
        // Show driver details
        if (drivers.length > 0) {
            console.log('\n   Driver Locations:');
            drivers.forEach(driver => {
                console.log(`      ${driver.vehicleId} (${driver.driverName}): ${driver.latitude}, ${driver.longitude}`);
            });
        } else {
            console.log('   ⚠️  No drivers found with GPS data');
        }
        
        // Show vehicle details
        if (vehicles.length > 0) {
            console.log('\n   Vehicle Locations:');
            vehicles.forEach(vehicle => {
                console.log(`      ${vehicle.vehicleId} (${vehicle.driverName}): ${vehicle.latitude}, ${vehicle.longitude}`);
            });
        }
        
        // Test 2: Check dashboard JavaScript file
        console.log('\n2️⃣ Checking dashboard JavaScript...');
        const fs = require('fs');
        const dashboardJs = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');
        
        const checks = {
            'ModernDashboard class': dashboardJs.includes('class ModernDashboard'),
            'Socket.IO initialization': dashboardJs.includes('this.socket = io()'),
            'live-location-update listener': dashboardJs.includes("socket.on('live-location-update'"),
            'updateDriverLocationOnMap method': dashboardJs.includes('updateDriverLocationOnMap(data)'),
            'join-admin-room emit': dashboardJs.includes("emit('join-admin-room')"),
            'Map creation': dashboardJs.includes('L.map('),
            'updateVehicleOnMap method': dashboardJs.includes('updateVehicleOnMap(vehicle)')
        };
        
        Object.entries(checks).forEach(([check, passed]) => {
            console.log(`   ${passed ? '✅' : '❌'} ${check}`);
        });
        
        // Test 3: Check driver portal auto-tracking
        console.log('\n3️⃣ Checking driver portal auto-tracking...');
        const driverPortalJs = fs.readFileSync('public/js/modern-driver-portal.js', 'utf8');
        
        const driverChecks = {
            'AutoLocationTracking class': driverPortalJs.includes('class AutoLocationTracking'),
            'Socket.IO connection': driverPortalJs.includes('this.socket = io()'),
            'driver-location-update emit': driverPortalJs.includes("emit('driver-location-update'"),
            'Geolocation API': driverPortalJs.includes('navigator.geolocation'),
            'Auto-start tracking': driverPortalJs.includes('startTracking()')
        };
        
        Object.entries(driverChecks).forEach(([check, passed]) => {
            console.log(`   ${passed ? '✅' : '❌'} ${check}`);
        });
        
        // Test 4: Check server Socket.IO handlers
        console.log('\n4️⃣ Checking server Socket.IO handlers...');
        const serverJs = fs.readFileSync('server.js', 'utf8');
        
        const serverChecks = {
            'Socket.IO setup': serverJs.includes('socketIo(server'),
            'driver-location-update handler': serverJs.includes("socket.on('driver-location-update'"),
            'live-location-update broadcast': serverJs.includes("emit('live-location-update'"),
            'join-admin-room handler': serverJs.includes("socket.on('join-admin-room'")
        };
        
        Object.entries(serverChecks).forEach(([check, passed]) => {
            console.log(`   ${passed ? '✅' : '❌'} ${check}`);
        });
        
        // Summary
        console.log('\n' + '='.repeat(60));
        console.log('📊 SUMMARY');
        console.log('='.repeat(60));
        
        if (drivers.length > 0) {
            console.log('✅ Drivers with GPS data found in database');
        } else {
            console.log('⚠️  No drivers with GPS data - need to add sample data');
        }
        
        if (vehicles.length > 0) {
            console.log('✅ Vehicles with GPS data found in database');
        }
        
        const allChecks = Object.values(checks).every(v => v) && 
                         Object.values(driverChecks).every(v => v) &&
                         Object.values(serverChecks).every(v => v);
        
        if (allChecks) {
            console.log('✅ All code checks passed');
        } else {
            console.log('⚠️  Some code checks failed');
        }
        
        console.log('\n📝 NEXT STEPS:');
        console.log('1. Restart server: node server.js');
        console.log('2. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
        console.log('3. Go to "Live Tracking" section');
        console.log('4. Open driver portal: http://localhost:3000/modern-driver-portal.html');
        console.log('5. Driver portal will auto-start location sharing');
        console.log('6. Watch admin map update in real-time!');
        
        console.log('\n💡 TIPS:');
        console.log('- Hard refresh browser: Ctrl+Shift+R');
        console.log('- Check browser console for location updates');
        console.log('- Allow location access when prompted');
        console.log('- Drivers appear as 👤 (orange), Vehicles as 🚛 (green)');
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
    }
}

testLiveTracking();
