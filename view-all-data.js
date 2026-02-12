const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
const Alert = require('./models/Alert');
const AlcoholTest = require('./models/AlcoholTest');
require('dotenv').config();

async function viewAllData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    
    console.log('='.repeat(60));
    console.log('📊 MONGODB DATABASE CONTENTS');
    console.log('='.repeat(60));
    
    // Drivers
    const drivers = await Driver.find();
    console.log(`\n👥 DRIVERS (${drivers.length} total):`);
    console.log('-'.repeat(40));
    drivers.forEach((driver, index) => {
      console.log(`${index + 1}. ${driver.name}`);
      console.log(`   ID: ${driver.driverId}`);
      console.log(`   Email: ${driver.email}`);
      console.log(`   Phone: ${driver.phone}`);
      console.log(`   License: ${driver.licenseNumber}`);
      console.log(`   Status: ${driver.status}`);
      console.log(`   Drunk Attempts: ${driver.drunkAttempts}`);
      console.log(`   Fired: ${driver.isFired ? 'Yes' : 'No'}`);
      console.log('');
    });
    
    // Vehicles
    const vehicles = await Vehicle.find();
    console.log(`\n🚗 VEHICLES (${vehicles.length} total):`);
    console.log('-'.repeat(40));
    vehicles.forEach((vehicle, index) => {
      console.log(`${index + 1}. ${vehicle.plateNumber}`);
      console.log(`   ID: ${vehicle.vehicleId}`);
      console.log(`   Model: ${vehicle.model}`);
      console.log(`   Status: ${vehicle.status}`);
      console.log(`   Engine: ${vehicle.engineStatus}`);
      console.log(`   Location: ${vehicle.location?.latitude || 'N/A'}, ${vehicle.location?.longitude || 'N/A'}`);
      console.log('');
    });
    
    // Alerts
    const alerts = await Alert.find().sort({ timestamp: -1 }).limit(10);
    console.log(`\n🚨 RECENT ALERTS (${alerts.length} shown):`);
    console.log('-'.repeat(40));
    alerts.forEach((alert, index) => {
      console.log(`${index + 1}. ${alert.type} - ${alert.severity}`);
      console.log(`   Message: ${alert.message}`);
      console.log(`   Time: ${alert.timestamp}`);
      console.log('');
    });
    
    // Alcohol Tests
    const tests = await AlcoholTest.find().sort({ timestamp: -1 }).limit(5);
    console.log(`\n🍺 RECENT ALCOHOL TESTS (${tests.length} shown):`);
    console.log('-'.repeat(40));
    tests.forEach((test, index) => {
      console.log(`${index + 1}. BAC: ${test.bacLevel}`);
      console.log(`   Result: ${test.result}`);
      console.log(`   Time: ${test.timestamp}`);
      console.log('');
    });
    
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

viewAllData();