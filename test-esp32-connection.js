// Test script to simulate ESP32 sending data to your server
const http = require('http');

// Your server configuration
const SERVER_HOST = 'localhost';
const SERVER_PORT = 3000;

// Sample sensor data (simulating ESP32 readings)
const sampleSensorData = {
  vehicleId: 'VH001',
  driverId: 'DR001',
  alcoholLevel: 0.02,
  heartRate: 72,
  temperature: 36.5,
  timestamp: Date.now()
};

function testESP32Connection() {
  console.log('🧪 Testing ESP32 Connection to Server...\n');
  
  const postData = JSON.stringify(sampleSensorData);
  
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

  const req = http.request(options, (res) => {
    console.log(`✅ Server Response Status: ${res.statusCode}`);
    console.log(`📋 Response Headers:`, res.headers);
    
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      console.log(`📊 Response Data:`, responseData);
      
      if (res.statusCode === 200) {
        console.log('\n🎉 SUCCESS: Your server is ready for ESP32 connections!');
        console.log('\n📝 Next Steps:');
        console.log('1. Update WiFi credentials in Arduino code');
        console.log('2. Change server IP to your computer\'s IP address');
        console.log('3. Upload code to ESP32');
        console.log('4. Monitor Serial output for connection status');
      } else {
        console.log('\n❌ ERROR: Server not responding correctly');
        console.log('Check if your server is running on port 3000');
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ Connection Error:', err.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('- Make sure your server is running (npm start)');
    console.log('- Check if port 3000 is available');
    console.log('- Verify firewall settings');
  });

  req.write(postData);
  req.end();
}

// Test multiple sensor readings
function testMultipleReadings() {
  console.log('\n🔄 Testing Multiple Sensor Readings...\n');
  
  const testData = [
    { vehicleId: 'VH001', driverId: 'DR001', alcoholLevel: 0.01, heartRate: 68, temperature: 36.2 },
    { vehicleId: 'VH001', driverId: 'DR001', alcoholLevel: 0.05, heartRate: 75, temperature: 36.8 },
    { vehicleId: 'VH001', driverId: 'DR001', alcoholLevel: 0.12, heartRate: 85, temperature: 37.1 }, // This should trigger alert
  ];
  
  testData.forEach((data, index) => {
    setTimeout(() => {
      console.log(`📡 Sending reading ${index + 1}:`, data);
      
      const postData = JSON.stringify(data);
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

      const req = http.request(options, (res) => {
        let responseData = '';
        res.on('data', (chunk) => responseData += chunk);
        res.on('end', () => {
          console.log(`   Response: ${responseData}`);
        });
      });

      req.write(postData);
      req.end();
    }, index * 2000); // 2 second delay between readings
  });
}

// Get your computer's IP address
function getLocalIPAddress() {
  const { networkInterfaces } = require('os');
  const nets = networkInterfaces();
  
  console.log('🌐 Your Computer\'s IP Addresses:');
  console.log('================================');
  
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`${name}: ${net.address}`);
      }
    }
  }
  
  console.log('\n💡 Use one of these IP addresses in your ESP32 code');
  console.log('   Example: const char* serverURL = "http://192.168.1.100:3000";');
}

// Main execution
console.log('🚀 ESP32 Connection Test Tool');
console.log('============================\n');

getLocalIPAddress();
console.log('\n');

// Test basic connection
testESP32Connection();

// Test multiple readings after 3 seconds
setTimeout(() => {
  testMultipleReadings();
}, 3000);