const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
const AlcoholTest = require('./models/AlcoholTest');
const Alert = require('./models/Alert');
require('dotenv').config();

async function addCompleteSampleData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Driver.deleteMany({});
    await Vehicle.deleteMany({});
    await AlcoholTest.deleteMany({});
    await Alert.deleteMany({});
    console.log('Cleared existing data');

    // Add drivers with proper fields
    const drivers = await Driver.insertMany([
      {
        driverId: 'DR001',
        name: 'John Smith',
        email: 'john.smith@transport.com',
        phone: '+1234567890',
        licenseNumber: 'DL123456789',
        status: 'SAFE',
        isActive: true,
        isFired: false,
        drunkAttempts: 0
      },
      {
        driverId: 'DR002',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@transport.com',
        phone: '+1234567891',
        licenseNumber: 'DL123456790',
        status: 'SAFE',
        isActive: true,
        isFired: false,
        drunkAttempts: 0
      },
      {
        driverId: 'DR003',
        name: 'Mike Wilson',
        email: 'mike.wilson@transport.com',
        phone: '+1234567892',
        licenseNumber: 'DL123456791',
        status: 'WARNING',
        isActive: true,
        isFired: false,
        drunkAttempts: 2
      },
      {
        driverId: 'DR004',
        name: 'Lisa Brown',
        email: 'lisa.brown@transport.com',
        phone: '+1234567893',
        licenseNumber: 'DL123456792',
        status: 'SAFE',
        isActive: true,
        isFired: false,
        drunkAttempts: 0
      },
      {
        driverId: 'DR005',
        name: 'David Davis',
        email: 'david.davis@transport.com',
        phone: '+1234567894',
        licenseNumber: 'DL123456793',
        status: 'FIRED',
        isActive: false,
        isFired: true,
        drunkAttempts: 4
      }
    ]);

    console.log(`✅ Added ${drivers.length} drivers`);

    // Add vehicles
    const vehicles = await Vehicle.insertMany([
      {
        vehicleId: 'VH001',
        make: 'Ford',
        model: 'Transit',
        year: 2022,
        licensePlate: 'ABC-1234',
        engineStatus: 'UNLOCKED',
        assignedDriver: drivers[0]._id
      },
      {
        vehicleId: 'VH002',
        make: 'Mercedes',
        model: 'Sprinter',
        year: 2023,
        licensePlate: 'DEF-5678',
        engineStatus: 'UNLOCKED',
        assignedDriver: drivers[1]._id
      },
      {
        vehicleId: 'VH003',
        make: 'Iveco',
        model: 'Daily',
        year: 2021,
        licensePlate: 'GHI-9012',
        engineStatus: 'LOCKED',
        assignedDriver: drivers[2]._id
      },
      {
        vehicleId: 'VH004',
        make: 'Volkswagen',
        model: 'Crafter',
        year: 2022,
        licensePlate: 'JKL-3456',
        engineStatus: 'UNLOCKED',
        assignedDriver: drivers[3]._id
      },
      {
        vehicleId: 'VH005',
        make: 'Renault',
        model: 'Master',
        year: 2023,
        licensePlate: 'MNO-7890',
        engineStatus: 'LOCKED'
      }
    ]);

    console.log(`✅ Added ${vehicles.length} vehicles`);

    // Update drivers with assigned vehicles
    drivers[0].assignedVehicle = vehicles[0]._id;
    drivers[1].assignedVehicle = vehicles[1]._id;
    drivers[2].assignedVehicle = vehicles[2]._id;
    drivers[3].assignedVehicle = vehicles[3]._id;

    await Promise.all([
      drivers[0].save(),
      drivers[1].save(),
      drivers[2].save(),
      drivers[3].save()
    ]);

    console.log('✅ Updated driver-vehicle assignments');

    // Add sample alcohol tests
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    const alcoholTests = await AlcoholTest.insertMany([
      {
        driver: drivers[0]._id,
        vehicle: vehicles[0]._id,
        alcoholLevel: 0.02,
        heartRate: 72,
        temperature: 36.5,
        result: 'PASS',
        timestamp: new Date(today.getTime() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        driver: drivers[1]._id,
        vehicle: vehicles[1]._id,
        alcoholLevel: 0.01,
        heartRate: 68,
        temperature: 36.8,
        result: 'PASS',
        timestamp: new Date(today.getTime() - 1 * 60 * 60 * 1000) // 1 hour ago
      },
      {
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        alcoholLevel: 0.12,
        heartRate: 85,
        temperature: 37.1,
        result: 'FAIL',
        timestamp: new Date(today.getTime() - 30 * 60 * 1000) // 30 minutes ago
      },
      {
        driver: drivers[0]._id,
        vehicle: vehicles[0]._id,
        alcoholLevel: 0.03,
        heartRate: 74,
        temperature: 36.7,
        result: 'PASS',
        timestamp: yesterday
      },
      {
        driver: drivers[3]._id,
        vehicle: vehicles[3]._id,
        alcoholLevel: 0.00,
        heartRate: 65,
        temperature: 36.4,
        result: 'PASS',
        timestamp: new Date(today.getTime() - 4 * 60 * 60 * 1000) // 4 hours ago
      }
    ]);

    console.log(`✅ Added ${alcoholTests.length} alcohol tests`);

    // Add sample alerts
    const alerts = await Alert.insertMany([
      {
        type: 'ALCOHOL_DETECTED',
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        message: 'High alcohol level detected for Mike Wilson (0.12%)',
        severity: 'HIGH',
        isRead: false,
        createdAt: new Date(today.getTime() - 30 * 60 * 1000)
      },
      {
        type: 'DRIVER_FIRED',
        driver: drivers[4]._id,
        message: 'Driver David Davis has been fired due to repeated violations',
        severity: 'CRITICAL',
        isRead: false,
        createdAt: new Date(today.getTime() - 60 * 60 * 1000)
      },
      {
        type: 'ENGINE_LOCKED',
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        message: 'Vehicle GHI-9012 engine locked due to failed alcohol test',
        severity: 'MEDIUM',
        isRead: true,
        createdAt: new Date(today.getTime() - 25 * 60 * 1000)
      }
    ]);

    console.log(`✅ Added ${alerts.length} alerts`);

    console.log('\n🎉 Complete sample data added successfully!');
    console.log('\n📊 Summary:');
    console.log(`- ${drivers.length} drivers (4 active, 1 fired)`);
    console.log(`- ${vehicles.length} vehicles (3 unlocked, 2 locked)`);
    console.log(`- ${alcoholTests.length} alcohol tests (4 pass, 1 fail)`);
    console.log(`- ${alerts.length} alerts (2 unread, 1 read)`);
    console.log('\n🌐 Refresh your dashboard at http://localhost:3000');

  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

addCompleteSampleData();