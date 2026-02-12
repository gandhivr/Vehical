// Test GPS Integration in Dashboard
const http = require('http');

const BASE_URL = 'localhost';
const PORT = 3000;

function makeRequest(path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: BASE_URL,
            port: PORT,
            path: path,
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', reject);
        req.end();
    });
}

async function testGPSIntegration() {
    console.log('🧪 Testing GPS Integration in Dashboard...\n');
    
    try {
        // Test 1: Check if GPS routes are accessible
        console.log('1️⃣ Testing GPS API endpoint...');
        const response = await makeRequest('/api/gps/all-locations');
        
        if (response.status === 200) {
            console.log(`✅ GPS API accessible`);
            const locations = response.data;
            console.log(`   Found ${locations.length} vehicles with GPS data\n`);
            
            if (locations.length > 0) {
                console.log('📍 Sample GPS Data:');
                locations.forEach(vehicle => {
                    console.log(`   - ${vehicle.driverId}: ${vehicle.name}`);
                    console.log(`     Location: ${vehicle.latitude}, ${vehicle.longitude}`);
                    console.log(`     Status: ${vehicle.status || 'UNKNOWN'}`);
                    console.log(`     Speed: ${vehicle.speed || 0} km/h\n`);
                });
            } else {
                console.log('⚠️  No GPS data found. To test:');
                console.log('   1. Open http://10.149.32.121:3000/mobile-gps-tracker.html');
                console.log('   2. Allow location permission in your browser');
                console.log('   3. GPS data will be sent automatically\n');
            }
        } else {
            console.log(`❌ GPS API returned status: ${response.status}\n`);
        }
        
        // Test 2: Check dashboard page
        console.log('2️⃣ Testing dashboard page...');
        const dashboardResponse = await makeRequest('/modern-dashboard.html');
        
        if (dashboardResponse.status === 200) {
            console.log('✅ Dashboard page accessible\n');
            
            // Test 3: Check if Leaflet is included
            if (dashboardResponse.data.includes('leaflet')) {
                console.log('✅ Leaflet map library included in dashboard\n');
            } else {
                console.log('❌ Leaflet map library NOT found in dashboard\n');
            }
        } else {
            console.log(`❌ Dashboard returned status: ${dashboardResponse.status}\n`);
        }
        
        console.log('✅ GPS Integration Test Complete!\n');
        console.log('📋 Next Steps:');
        console.log('   1. Server is running ✓');
        console.log('   2. Open dashboard: http://10.149.32.121:3000/modern-dashboard.html');
        console.log('   3. Click "Live Tracking" in the sidebar');
        console.log('   4. Open mobile tracker: http://10.149.32.121:3000/mobile-gps-tracker.html');
        console.log('   5. Allow location permission to see real-time tracking\n');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('\n⚠️  Server is not running. Start it with: node server.js\n');
        }
    }
}

testGPSIntegration();
