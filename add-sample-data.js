const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
const AlcoholTest = require('./models/AlcoholTest');
const Alert = require('./models/Alert');
require('dotenv').config();

async function addSampleData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    console.log('Connected to MongoDB');

    // Check if data already exists
    const existingDrivers = await Driver.countDocuments();
    if (existingDrivers > 0) {
      console.log('Sample data already exists!');
      console.log(`Found ${existingDrivers} drivers in database`);
      await mongoose.connection.close();
      return;
    }

    // Sample drivers
    const drivers = await Driver.insertMany([
      {
        driverId: 'DR001',
        name: 'John Smith',
        email: 'john.smith@transport.com',
        phone: '+1234567890',
        licenseNumber: 'DL123456789',
        status: 'SAFE'
      },
      {
        driverId: 'DR002',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@transport.com',
        phone: '+1234567891',
        licenseNumber: 'DL123456790',
        status: 'SAFE'
      },
      {
        driverId: 'DR003',
        name: 'Mike Wilson',
        email: 'mike.wilson@transport.com',
        phone: '+1234567892',
        licenseNumber: 'DL123456791',
        status: 'WARNING',
        drunkAttempts: 1
      },
      {
        driverId: 'DR004',
        name: 'Lisa Brown',
        email: 'lisa.brown@transport.com',
        phone: '+1234567893',
        licenseNumber: 'DL123456792',
        status: 'SAFE'
      },
      {
        driverId: 'DR005',
        name: 'David Davis',
        email: 'david.davis@transport.com',
        phone: '+1234567894',
        licenseNumber: 'DL123456793',
        status: 'FIRED',
        drunkAttempts: 4,
        isFired: true,
        isActive: false
      }
    ]);

    // Sample vehicles
    const vehicles = await Vehicle.insertMany([
      {
        vehicleId: 'VH001',
        make: 'Ford',
        model: 'Transit',
        year: 2022,
        licensePlate: 'ABC-1234',
        engineStatus: 'UNLOCKED'
      },
      {
        vehicleId: 'VH002',
        make: 'Mercedes',
        model: 'Sprinter',
        year: 2023,
        licensePlate: 'DEF-5678',
        engineStatus: 'LOCKED'
      },
      {
        vehicleId: 'VH003',
        make: 'Iveco',
        model: 'Daily',
        year: 2021,
        licensePlate: 'GHI-9012',
        engineStatus: 'UNLOCKED'
      },
      {
        vehicleId: 'VH004',
        make: 'Volkswagen',
        model: 'Crafter',
        year: 2022,
        licensePlate: 'JKL-3456',
        engineStatus: 'UNLOCKED'
      }
    ]);

    // Assign vehicles to drivers
    drivers[0].assignedVehicle = vehicles[0]._id;
    vehicles[0].assignedDriver = drivers[0]._id;
    await drivers[0].save();
    await vehicles[0].save();

    drivers[1].assignedVehicle = vehicles[1]._id;
    vehicles[1].assignedDriver = drivers[1]._id;
    await drivers[1].save();
    await vehicles[1].save();

    drivers[2].assignedVehicle = vehicles[2]._id;
    vehicles[2].assignedDriver = drivers[2]._id;
    await drivers[2].save();
    await vehicles[2].save();

    // Add some sample alcohol tests
    const alcoholTests = await AlcoholTest.insertMany([
      {
        driver: drivers[0]._id,
        vehicle: vehicles[0]._id,
        alcoholLevel: 0.02,
        heartRate: 72,
        temperature: 36.5,
        result: 'PASS'
      },
      {
        driver: drivers[1]._id,
        vehicle: vehicles[1]._id,
        alcoholLevel: 0.01,
        heartRate: 68,
        temperature: 36.8,
        result: 'PASS'
      },
      {
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        alcoholLevel: 0.12,
        heartRate: 85,
        temperature: 37.1,
        result: 'FAIL'
      }
    ]);

    // Add some sample alerts
    await Alert.insertMany([
      {
        type: 'ALCOHOL_DETECTED',
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        message: 'High alcohol level detected for Mike Wilson',
        severity: 'HIGH'
      },
      {
        type: 'DRIVER_FIRED',
        driver: drivers[4]._id,
        message: 'Driver David Davis has been fired due to repeated violations',
        severity: 'CRITICAL'
      }
    ]);

    console.log('✅ Sample data added successfully!');
    console.log(`📊 Added ${drivers.length} drivers, ${vehicles.length} vehicles, ${alcoholTests.length} tests, and 2 alerts`);
    
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  } finally {
    await mongoose.connection.close();
  }
}

addSampleData();