// Test ESP32 POST endpoint
const http = require('http');

const testData = {
    vehicleId: "VH001",
    driverId: "DR001",
    alcoholLevel: 0.005,
    rawSensorValue: 392,
    heartRate: 0,
    temperature: 0,
    timestamp: Date.now(),
    smartDetection: true
};

const postData = JSON.stringify(testData);

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/smart-sensors/smart-data',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

console.log('🧪 Testing ESP32 POST endpoint...');
console.log('📤 Sending data:', testData);
console.log('');

const req = http.request(options, (res) => {
    console.log(`✅ Response Status: ${res.statusCode}`);
    console.log(`📋 Response Headers:`, res.headers);
    
    let responseData = '';
    
    res.on('data', (chunk) => {
        responseData += chunk;
    });
    
    res.on('end', () => {
        console.log('📥 Response Body:', responseData);
        try {
            const parsed = JSON.parse(responseData);
            console.log('\n✅ Parsed Response:');
            console.log('   Success:', parsed.success);
            console.log('   Result:', parsed.result);
            console.log('   Engine Action:', parsed.engineAction);
            console.log('   Driver Status:', parsed.driverStatus);
            console.log('   Raw Sensor:', parsed.rawSensorValue);
            console.log('   Alcohol Level:', parsed.alcoholLevel);
        } catch (e) {
            console.log('⚠️ Could not parse response as JSON');
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Request Error:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Is the server running? (node server.js)');
    console.log('2. Is port 3000 available?');
    console.log('3. Check firewall settings');
});

req.write(postData);
req.end();

console.log('⏳ Waiting for response...\n');
