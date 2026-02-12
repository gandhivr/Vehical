const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
const AlcoholTest = require('./models/AlcoholTest');
const Alert = require('./models/Alert');
require('dotenv').config();

async function populateDashboardData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Driver.deleteMany({});
    await Vehicle.deleteMany({});
    await AlcoholTest.deleteMany({});
    await Alert.deleteMany({});
    console.log('Cleared existing data');

    // Create vehicles first
    const vehicles = await Vehicle.insertMany([
      {
        vehicleId: 'VH001',
        make: 'Ford',
        model: 'Transit',
        year: 2022,
        licensePlate: 'ABC-123',
        engineStatus: 'UNLOCKED',
        isActive: true,
        sensorData: {
          alcoholLevel: 0.00,
          heartRate: 72,
          temperature: 36.5,
          lastUpdated: new Date()
        },
        location: {
          latitude: 40.7128,
          longitude: -74.0060,
          lastUpdated: new Date()
        }
      },
      {
        vehicleId: 'VH002',
        make: 'Mercedes',
        model: 'Sprinter',
        year: 2023,
        licensePlate: 'DEF-456',
        engineStatus: 'LOCKED',
        isActive: true,
        sensorData: {
          alcoholLevel: 0.12,
          heartRate: 95,
          temperature: 37.2,
          lastUpdated: new Date()
        },
        location: {
          latitude: 40.7589,
          longitude: -73.9851,
          lastUpdated: new Date()
        }
      },
      {
        vehicleId: 'VH003',
        make: 'Volvo',
        model: 'FH16',
        year: 2021,
        licensePlate: 'GHI-789',
        engineStatus: 'UNLOCKED',
        isActive: true,
        sensorData: {
          alcoholLevel: 0.02,
          heartRate: 68,
          temperature: 36.8,
          lastUpdated: new Date()
        }
      },
      {
        vehicleId: 'VH004',
        make: 'Scania',
        model: 'R450',
        year: 2022,
        licensePlate: 'JKL-012',
        engineStatus: 'UNLOCKED',
        isActive: true,
        sensorData: {
          alcoholLevel: 0.00,
          heartRate: 75,
          temperature: 36.3,
          lastUpdated: new Date()
        }
      },
      {
        vehicleId: 'VH005',
        make: 'MAN',
        model: 'TGX',
        year: 2020,
        licensePlate: 'MNO-345',
        engineStatus: 'UNLOCKED',
        isActive: true
      }
    ]);

    console.log('Created vehicles:', vehicles.length);

    // Create drivers with vehicle assignments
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
        drunkAttempts: 0,
        assignedVehicle: vehicles[0]._id,
        currentVitals: {
          heartRate: 72,
          temperature: 36.5,
          alcoholLevel: 0.00,
          lastUpdated: new Date()
        }
      },
      {
        driverId: 'DR002',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@transport.com',
        phone: '+1234567891',
        licenseNumber: 'DL123456790',
        status: 'DRUNK',
        isActive: true,
        isFired: false,
        drunkAttempts: 1,
        assignedVehicle: vehicles[1]._id,
        currentVitals: {
          heartRate: 95,
          temperature: 37.2,
          alcoholLevel: 0.12,
          lastUpdated: new Date()
        }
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
        drunkAttempts: 0,
        assignedVehicle: vehicles[2]._id,
        currentVitals: {
          heartRate: 68,
          temperature: 36.8,
          alcoholLevel: 0.02,
          lastUpdated: new Date()
        }
      },
      {
        driverId: 'DR004',
        name: 'Emily Davis',
        email: 'emily.davis@transport.com',
        phone: '+1234567893',
        licenseNumber: 'DL123456792',
        status: 'SAFE',
        isActive: true,
        isFired: false,
        drunkAttempts: 0,
        assignedVehicle: vehicles[3]._id,
        currentVitals: {
          heartRate: 75,
          temperature: 36.3,
          alcoholLevel: 0.00,
          lastUpdated: new Date()
        }
      },
      {
        driverId: 'DR005',
        name: 'Robert Brown',
        email: 'robert.brown@transport.com',
        phone: '+1234567894',
        licenseNumber: 'DL123456793',
        status: 'FIRED',
        isActive: false,
        isFired: true,
        drunkAttempts: 4,
        assignedVehicle: null
      }
    ]);

    console.log('Created drivers:', drivers.length);

    // Update vehicles with assigned drivers
    await Vehicle.findByIdAndUpdate(vehicles[0]._id, { assignedDriver: drivers[0]._id });
    await Vehicle.findByIdAndUpdate(vehicles[1]._id, { assignedDriver: drivers[1]._id });
    await Vehicle.findByIdAndUpdate(vehicles[2]._id, { assignedDriver: drivers[2]._id });
    await Vehicle.findByIdAndUpdate(vehicles[3]._id, { assignedDriver: drivers[3]._id });

    // Create alcohol test records for the last 24 hours
    const now = new Date();
    const testRecords = [];
    
    // Generate test data for each active driver over the last 24 hours
    for (let i = 0; i < 4; i++) {
      const driver = drivers[i];
      const vehicle = vehicles[i];
      
      // Generate 6-8 tests per driver over 24 hours
      for (let j = 0; j < 7; j++) {
        const testTime = new Date(now.getTime() - (j * 3 + Math.random() * 2) * 60 * 60 * 1000);
        
        let alcoholLevel, heartRate, result, engineAction;
        
        if (driver.driverId === 'DR002' && j < 2) {
          // Sarah has recent failed tests
          alcoholLevel = 0.08 + Math.random() * 0.05;
          heartRate = 85 + Math.random() * 15;
          result = 'FAIL';
          engineAction = 'LOCKED';
        } else if (driver.driverId === 'DR003' && j < 1) {
          // Mike has a warning test
          alcoholLevel = 0.05 + Math.random() * 0.02;
          heartRate = 75 + Math.random() * 10;
          result = 'WARNING';
          engineAction = 'UNLOCKED';
        } else {
          // Normal safe tests
          alcoholLevel = Math.random() * 0.03;
          heartRate = 60 + Math.random() * 20;
          result = 'PASS';
          engineAction = 'UNLOCKED';
        }
        
        testRecords.push({
          driver: driver._id,
          vehicle: vehicle._id,
          alcoholLevel,
          heartRate,
          temperature: 36 + Math.random() * 2,
          result,
          engineAction,
          timestamp: testTime
        });
      }
    }

    const alcoholTests = await AlcoholTest.insertMany(testRecords);
    console.log('Created alcohol tests:', alcoholTests.length);

    // Create alerts
    const alerts = await Alert.insertMany([
      {
        type: 'ALCOHOL_DETECTED',
        driver: drivers[1]._id,
        vehicle: vehicles[1]._id,
        message: 'Alcohol detected: 0.12% BAC. Attempt 1/4',
        severity: 'HIGH',
        isRead: false,
        data: {
          alcoholLevel: 0.12,
          heartRate: 95,
          temperature: 37.2,
          drunkAttempts: 1
        }
      },
      {
        type: 'ENGINE_LOCKED',
        driver: drivers[1]._id,
        vehicle: vehicles[1]._id,
        message: 'Vehicle engine locked due to alcohol detection',
        severity: 'HIGH',
        isRead: false,
        data: {
          alcoholLevel: 0.12,
          heartRate: 95,
          temperature: 37.2
        }
      },
      {
        type: 'FINAL_WARNING',
        driver: drivers[2]._id,
        vehicle: vehicles[2]._id,
        message: 'Driver showing warning signs - alcohol level: 0.06% BAC',
        severity: 'MEDIUM',
        isRead: false,
        data: {
          alcoholLevel: 0.06,
          heartRate: 68,
          temperature: 36.8
        }
      },
      {
        type: 'DRIVER_FIRED',
        driver: drivers[4]._id,
        vehicle: vehicles[4]._id,
        message: 'Driver fired due to 4 drunk driving attempts',
        severity: 'CRITICAL',
        isRead: true,
        data: {
          drunkAttempts: 4
        }
      }
    ]);

    console.log('Created alerts:', alerts.length);

    console.log('\n=== Dashboard Data Summary ===');
    console.log(`Total Drivers: ${drivers.length}`);
    console.log(`Active Drivers: ${drivers.filter(d => d.isActive).length}`);
    console.log(`Fired Drivers: ${drivers.filter(d => d.isFired).length}`);
    console.log(`Drunk Drivers: ${drivers.filter(d => d.status === 'DRUNK').length}`);
    console.log(`Total Vehicles: ${vehicles.length}`);
    console.log(`Locked Vehicles: ${vehicles.filter(v => v.engineStatus === 'LOCKED').length}`);
    console.log(`Available Vehicles: ${vehicles.filter(v => v.engineStatus === 'UNLOCKED').length}`);
    console.log(`Today's Tests: ${alcoholTests.length}`);
    console.log(`Failed Tests: ${alcoholTests.filter(t => t.result === 'FAIL').length}`);
    console.log(`Unread Alerts: ${alerts.filter(a => !a.isRead).length}`);
    
    const successRate = alcoholTests.length > 0 ? 
      ((alcoholTests.length - alcoholTests.filter(t => t.result === 'FAIL').length) / alcoholTests.length * 100).toFixed(1) : 100;
    console.log(`Success Rate: ${successRate}%`);

    console.log('\n✅ Dashboard data populated successfully!');
    console.log('🚀 Start your server and refresh the dashboard to see the data.');

  } catch (error) {
    console.error('Error populating dashboard data:', error);
  } finally {
    await mongoose.disconnect();
  }
}

populateDashboardData();