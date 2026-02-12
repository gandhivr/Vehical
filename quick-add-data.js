// Quick script to add sample data via HTTP requests
const http = require('http');

const sampleDriver = {
  driverId: 'DR001',
  name: 'John Smith',
  email: 'john.smith@transport.com',
  phone: '+1234567890',
  licenseNumber: 'DL123456789',
  status: 'SAFE'
};

const sampleVehicle = {
  vehicleId: 'VH001',
  make: 'Ford',
  model: 'Transit',
  year: 2022,
  licensePlate: 'ABC-1234',
  engineStatus: 'UNLOCKED'
};

function makeRequest(path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        resolve({ status: res.statusCode, data: responseData });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

async function addSampleData() {
  try {
    console.log('Adding sample driver...');
    const driverResult = await makeRequest('/api/drivers', sampleDriver);
    console.log('Driver added:', driverResult.status === 201 ? 'Success' : 'Failed');
    
    console.log('Adding sample vehicle...');
    const vehicleResult = await makeRequest('/api/vehicles', sampleVehicle);
    console.log('Vehicle added:', vehicleResult.status === 201 ? 'Success' : 'Failed');
    
    console.log('Sample data added! Check your dashboard at http://localhost:3000');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

addSampleData();