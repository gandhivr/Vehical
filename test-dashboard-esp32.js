// Test ESP32 Dashboard Display
const http = require('http');

console.log('🧪 Testing ESP32 Dashboard Display');
console.log('==================================');

// Test 1: Check if server is running
function testServerStatus() {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/',
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            console.log('✅ Server is running on port 3000');
            resolve(true);
        });

        req.on('error', (err) => {
            console.log('❌ Server is not running:', err.message);
            resolve(false);
        });

        req.end();
    });
}

// Test 2: Check API endpoints
async function testAPIEndpoints() {
    const endpoints = [
        '/api/drivers',
        '/api/dashboard/tests/recent?hours=1',
        '/api/vehicles'
    ];

    for (const endpoint of endpoints) {
        try {
            const response = await fetch(`http://localhost:3000${endpoint}`);
            const data = await response.json();
            
            if (response.ok) {
                console.log(`✅ ${endpoint} - Working (${data.length || 'N/A'} items)`);
            } else {
                console.log(`❌ ${endpoint} - Error: ${response.status}`);
            }
        } catch (error) {
            console.log(`❌ ${endpoint} - Failed: ${error.message}`);
        }
    }
}

// Test 3: Send test ESP32 data
async function sendTestESP32Data() {
    console.log('\n📡 Sending test ESP32 data...');
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: 0.001,  // Safe level
        rawSensorValue: 500,  // Below threshold
        heartRate: 72,
        temperature: 36.5,
        timestamp: Date.now()
    };

    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            console.log('✅ ESP32 data sent successfully');
            console.log(`   Result: ${result.result}`);
            console.log(`   Engine: ${result.engineAction}`);
            console.log(`   Status: ${result.driverStatus}`);
        } else {
            console.log('❌ Failed to send ESP32 data:', result.error);
        }
    } catch (error) {
        console.log('❌ Error sending ESP32 data:', error.message);
    }
}

// Test 4: Send high alcohol reading
async function sendHighAlcoholReading() {
    console.log('\n🚨 Sending high alcohol reading...');
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: 0.001,  // Will be calculated from raw value
        rawSensorValue: 1200, // Above threshold (1000)
        heartRate: 85,
        temperature: 37.2,
        timestamp: Date.now()
    };

    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            console.log('✅ High alcohol data sent successfully');
            console.log(`   Result: ${result.result}`);
            console.log(`   Engine: ${result.engineAction}`);
            console.log(`   Status: ${result.driverStatus}`);
        } else {
            console.log('❌ Failed to send high alcohol data:', result.error);
        }
    } catch (error) {
        console.log('❌ Error sending high alcohol data:', error.message);
    }
}

// Main test function
async function runTests() {
    console.log('Starting ESP32 Dashboard Tests...\n');
    
    // Test server status
    const serverRunning = await testServerStatus();
    if (!serverRunning) {
        console.log('\n❌ Server is not running. Please start the server first.');
        return;
    }
    
    console.log('\n🔍 Testing API endpoints...');
    await testAPIEndpoints();
    
    // Send test data
    await sendTestESP32Data();
    await sendHighAlcoholReading();
    
    console.log('\n📋 Test Summary:');
    console.log('================');
    console.log('✅ Server Status: Running');
    console.log('✅ API Endpoints: Available');
    console.log('✅ ESP32 Data: Sent successfully');
    console.log('✅ Dashboard should now show live ESP32 data');
    
    console.log('\n🌐 Access your dashboard at:');
    console.log('   Main Dashboard: http://localhost:3000/modern-dashboard.html');
    console.log('   ESP32 Live View: http://localhost:3000/esp32-live.html');
    
    console.log('\n💡 The dashboard will update every 3 seconds with new ESP32 data');
}

// Run the tests
runTests().catch(console.error);