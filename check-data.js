const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
require('dotenv').config();

async function checkData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    
    const driverCount = await Driver.countDocuments();
    const vehicleCount = await Vehicle.countDocuments();
    
    console.log(`Drivers in database: ${driverCount}`);
    console.log(`Vehicles in database: ${vehicleCount}`);
    
    if (driverCount > 0) {
      const drivers = await Driver.find().limit(3);
      console.log('\nSample drivers:');
      drivers.forEach(driver => {
        console.log(`- ${driver.name} (${driver.status})`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

checkData();