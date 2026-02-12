const mongoose = require('mongoose');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
require('dotenv').config();

// Sample data
const sampleDrivers = [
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
];

const sampleVehicles = [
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
  },
  {
    vehicleId: 'VH005',
    make: 'Renault',
    model: 'Master',
    year: 2023,
    licensePlate: 'MNO-7890',
    engineStatus: 'LOCKED'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Driver.deleteMany({});
    await Vehicle.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample drivers
    const drivers = await Driver.insertMany(sampleDrivers);
    console.log(`Inserted ${drivers.length} drivers`);

    // Insert sample vehicles
    const vehicles = await Vehicle.insertMany(sampleVehicles);
    console.log(`Inserted ${vehicles.length} vehicles`);

    // Assign some vehicles to drivers
    const assignments = [
      { driverIndex: 0, vehicleIndex: 0 }, // John Smith -> Ford Transit
      { driverIndex: 1, vehicleIndex: 1 }, // Sarah Johnson -> Mercedes Sprinter
      { driverIndex: 2, vehicleIndex: 2 }, // Mike Wilson -> Iveco Daily
      { driverIndex: 3, vehicleIndex: 3 }  // Lisa Brown -> Volkswagen Crafter
      // David Davis (fired) gets no vehicle
    ];

    for (const assignment of assignments) {
      const driver = drivers[assignment.driverIndex];
      const vehicle = vehicles[assignment.vehicleIndex];
      
      driver.assignedVehicle = vehicle._id;
      vehicle.assignedDriver = driver._id;
      
      await driver.save();
      await vehicle.save();
      
      console.log(`Assigned ${vehicle.licensePlate} to ${driver.name}`);
    }

    console.log('Database seeded successfully!');
    console.log('\nSample Data Summary:');
    console.log('===================');
    console.log('Drivers:');
    drivers.forEach(driver => {
      console.log(`- ${driver.name} (${driver.driverId}) - Status: ${driver.status}`);
    });
    console.log('\nVehicles:');
    vehicles.forEach(vehicle => {
      console.log(`- ${vehicle.make} ${vehicle.model} (${vehicle.licensePlate}) - Engine: ${vehicle.engineStatus}`);
    });

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run the seeding function
seedDatabase();