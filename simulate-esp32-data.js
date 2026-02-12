// Simulate ESP32 sending data to test dashboard display
const http = require('http');

let testCount = 0;
const scenarios = [
    { name: 'Fresh Air', raw: 350, alcohol: 0.000 },
    { name: 'Normal', raw: 500, alcohol: 0.005 },
    { name: 'Warning', raw: 750, alcohol: 0.050 },
    { name: 'Alcohol Detected', raw: 1200, alcohol: 0.120 },
    { name: 'High Alcohol', raw: 1500, alcohol: 0.150 }
];

function sendESP32Data(scenario) {
    const testData = {
        vehicleId: "VH001",
        driverId: "DR001",
        alcoholLevel: scenario.alcohol,
        rawSensorValue: scenario.raw,
        heartRate: 75,
        temperature: 36.5,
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

    console.log(`\n${'='.repeat(60)}`);
    console.log(`📡 Test ${testCount + 1}: ${scenario.name}`);
    console.log(`   Raw Sensor: ${scenario.raw}`);
    console.log(`   Alcohol: ${(scenario.alcohol * 100).toFixed(3)}%`);
    console.log(`${'='.repeat(60)}`);

    const req = http.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
            responseData += chunk;
        });
        
        res.on('end', () => {
            try {
                const parsed = JSON.parse(responseData);
                console.log(`✅ Response Status: ${res.statusCode}`);
                console.log(`   Engine Action: ${parsed.engineAction}`);
                console.log(`   Driver Status: ${parsed.driverStatus}`);
                console.log(`   Result: ${parsed.result}`);
                
                if (parsed.engineAction === 'LOCKED') {
                    console.log(`   🔒 ENGINE LOCKED - Dashboard should show red alert!`);
                } else {
                    console.log(`   🔓 ENGINE UNLOCKED - Dashboard should show green!`);
                }
            } catch (e) {
                console.log(`❌ Error parsing response: ${e.message}`);
            }
        });
    });

    req.on('error', (error) => {
        console.error(`❌ Request Error: ${error.message}`);
        console.log('   Make sure server is running: node server.js');
    });

    req.write(postData);
    req.end();
}

console.log('🧪 ESP32 Data Simulator');
console.log('This will send test data to your server to verify dashboard display\n');
console.log('📋 Make sure:');
console.log('   1. Server is running (node server.js)');
console.log('   2. Dashboard is open in browser (http://localhost:3000)');
console.log('   3. Watch the dashboard update in real-time!\n');

// Send data every 5 seconds
function runSimulation() {
    if (testCount < scenarios.length) {
        sendESP32Data(scenarios[testCount]);
        testCount++;
        setTimeout(runSimulation, 5000);
    } else {
        console.log(`\n${'='.repeat(60)}`);
        console.log('✅ Simulation Complete!');
        console.log('   Check your dashboard - it should show the latest data');
        console.log('   Refresh the page if needed');
        console.log(`${'='.repeat(60)}\n`);
    }
}

// Start simulation
runSimulation();
