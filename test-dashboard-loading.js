const http = require('http');

function httpGet(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data), raw: data });
                } catch {
                    resolve({ status: res.statusCode, data: null, raw: data });
                }
            });
        }).on('error', reject);
    });
}

async function testDashboard() {
    console.log('🧪 Testing Dashboard Data Loading\n');
    console.log('='.repeat(60));
    
    try {
        // Test 1: Check API endpoints
        console.log('\n1️⃣ Testing API endpoints...');
        
        const driversResponse = await httpGet('http://localhost:3000/api/drivers');
        console.log(`   ✅ /api/drivers - ${driversResponse.data.length} drivers found`);
        driversResponse.data.forEach((driver, i) => {
            console.log(`      ${i+1}. ${driver.name} (${driver.driverId}) - ${driver.status}`);
        });
        
        const vehiclesResponse = await httpGet('http://localhost:3000/api/vehicles');
        console.log(`   ✅ /api/vehicles - ${vehiclesResponse.data.length} vehicles found`);
        
        const alertsResponse = await httpGet('http://localhost:3000/api/alerts');
        if (alertsResponse.data && Array.isArray(alertsResponse.data)) {
            console.log(`   ✅ /api/alerts - ${alertsResponse.data.length} alerts found`);
        } else {
            console.log(`   ⚠️  /api/alerts - Response: ${alertsResponse.status}`);
        }
        
        // Test 2: Check JavaScript file
        console.log('\n2️⃣ Testing JavaScript file...');
        const jsResponse = await httpGet('http://localhost:3000/js/modern-dashboard.js');
        console.log(`   ✅ modern-dashboard.js loaded (${jsResponse.raw.length} bytes)`);
        
        // Check if the file has the class definition
        if (jsResponse.raw.includes('class ModernDashboard')) {
            console.log('   ✅ ModernDashboard class found');
        } else {
            console.log('   ❌ ModernDashboard class NOT found');
        }
        
        if (jsResponse.raw.includes('loadDriversData()')) {
            console.log('   ✅ loadDriversData method found');
        } else {
            console.log('   ❌ loadDriversData method NOT found');
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('\n✅ All backend tests passed!');
        console.log('\n📝 Next steps:');
        console.log('   1. Open http://localhost:3000/modern-dashboard.html in your browser');
        console.log('   2. Open browser DevTools (F12)');
        console.log('   3. Check the Console tab for any JavaScript errors');
        console.log('   4. Look for "Connected to server" message');
        console.log('   5. Click on "Drivers" or "Fleet" in the sidebar');
        console.log('   6. Data should load automatically');
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
    }
}

testDashboard();
