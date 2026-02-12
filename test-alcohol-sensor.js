// Test script to simulate MQ-3 alcohol sensor data
const http = require('http');

const SERVER_HOST = 'localhost';
const SERVER_PORT = 3000;

// Simulate different alcohol levels
const alcoholTestData = [
  { level: 0.00, description: "Clean air - no alcohol" },
  { level: 0.02, description: "Very low alcohol (safe)" },
  { level: 0.05, description: "Low alcohol (approaching warning)" },
  { level: 0.08, description: "Threshold level (should trigger alert)" },
  { level: 0.12, description: "High alcohol (should lock engine)" },
  { level: 0.15, description: "Very high alcohol (critical)" }
];

function testAlcoholLevel(alcoholLevel, description) {
  return new Promise((resolve, reject) => {
    const sensorData = {
      vehicleId: 'VH001',
      driverId: 'DR001',
      alcoholLevel: alcoholLevel,
      heartRate: 0,        // Not using heart rate
      temperature: 0,      // Not using temperature
      timestamp: Date.now()
    };

    const postData = JSON.stringify(sensorData);
    
    const options = {
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path: '/api/sensors/data',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    console.log(`\n🧪 Testing: ${description}`);
    console.log(`🍺 Alcohol Level: ${alcoholLevel}% BAC`);

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => responseData += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(responseData);
          
          console.log(`📊 Status Code: ${res.statusCode}`);
          console.log(`📋 Result: ${response.result}`);
          console.log(`🚗 Engine Action: ${response.engineAction}`);
          console.log(`👤 Driver Status: ${response.driverStatus}`);
          console.log(`🔢 Drunk Attempts: ${response.drunkAttempts}/${response.maxAttempts}`);
          
          if (response.result === 'FAIL') {
            console.log(`🚨 ALERT: Alcohol detected! Engine locked!`);
          } else {
            console.log(`✅ Safe to drive`);
          }
          
          resolve(response);
        } catch (error) {
          console.log(`❌ Error parsing response: ${error.message}`);
          reject(error);
        }
      });
    });

    req.on('error', (err) => {
      console.error(`❌ Connection Error: ${err.message}`);
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

async function runAlcoholTests() {
  console.log('🍺 Alcohol Sensor Test Suite');
  console.log('============================');
  console.log('Simulating MQ-3 sensor readings...\n');

  for (let i = 0; i < alcoholTestData.length; i++) {
    const test = alcoholTestData[i];
    
    try {
      await testAlcoholLevel(test.level, test.description);
      
      // Wait 2 seconds between tests
      if (i < alcoholTestData.length - 1) {
        console.log('⏳ Waiting 2 seconds...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`Test failed: ${error.message}`);
    }
  }

  console.log('\n🎉 All tests completed!');
  console.log('\n📊 What to check on your dashboard:');
  console.log('- Real-time driver status updates');
  console.log('- Engine lock/unlock status changes');
  console.log('- Alert notifications for high alcohol');
  console.log('- Historical alcohol level charts');
  console.log('- Driver drunk attempt counter');
}

// Test dashboard API endpoints
async function testDashboardEndpoints() {
  console.log('\n🌐 Testing Dashboard API Endpoints...');
  console.log('=====================================');

  const endpoints = [
    '/api/dashboard/stats',
    '/api/drivers',
    '/api/vehicles',
    '/api/dashboard/alerts'
  ];

  for (const endpoint of endpoints) {
    try {
      const options = {
        hostname: SERVER_HOST,
        port: SERVER_PORT,
        path: endpoint,
        method: 'GET'
      };

      await new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => {
            console.log(`✅ ${endpoint}: Status ${res.statusCode}`);
            resolve();
          });
        });

        req.on('error', (err) => {
          console.log(`❌ ${endpoint}: ${err.message}`);
          reject(err);
        });

        req.end();
      });
    } catch (error) {
      console.log(`❌ ${endpoint}: Failed`);
    }
  }
}

// Main execution
async function main() {
  try {
    await runAlcoholTests();
    await testDashboardEndpoints();
    
    console.log('\n🔗 Next Steps:');
    console.log('1. Connect MQ-3 sensor to ESP32 (3 wires only)');
    console.log('2. Update WiFi credentials in Arduino code');
    console.log('3. Upload code to ESP32');
    console.log('4. Monitor Serial output for readings');
    console.log('5. Watch dashboard for real-time updates');
    
  } catch (error) {
    console.error('Test suite failed:', error.message);
  }
}

main();