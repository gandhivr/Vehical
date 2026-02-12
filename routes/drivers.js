const express = require('express');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const AlcoholTest = require('../models/AlcoholTest');
const Alert = require('../models/Alert');
const { sendDriverCredentials } = require('../utils/email-service');
const router = express.Router();

// Get all drivers
router.get('/', async (req, res) => {
  try {
    const drivers = await Driver.find().populate('assignedVehicle');
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get driver by ID
router.get('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('assignedVehicle');
    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }
    res.json(driver);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new driver
router.post('/', async (req, res) => {
  try {
    const driver = new Driver(req.body);
    await driver.save();
    
    // Generate temporary password if not provided
    const tempPassword = req.body.password || Math.random().toString(36).slice(-8);
    
    // Send credentials email to driver
    const emailData = {
      name: driver.name,
      email: driver.email,
      driverId: driver.driverId,
      password: tempPassword,
      phone: driver.phone
    };
    
    sendDriverCredentials(emailData)
      .then(result => {
        if (result.success) {
          console.log(`✅ Credentials email sent to ${driver.email}`);
        }
      })
      .catch(err => console.error('Email failed:', err));
    
    res.status(201).json({
      ...driver.toObject(),
      message: 'Driver created successfully. Login credentials sent to email.'
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update driver
router.put('/:id', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }
    res.json(driver);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Assign vehicle to driver
router.post('/:driverId/assign-vehicle/:vehicleId', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.driverId);
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    
    if (!driver || !vehicle) {
      return res.status(404).json({ error: 'Driver or vehicle not found' });
    }
    
    if (driver.isFired) {
      return res.status(400).json({ error: 'Cannot assign vehicle to fired driver' });
    }
    
    // Remove previous assignments
    if (driver.assignedVehicle) {
      await Vehicle.findByIdAndUpdate(driver.assignedVehicle, { assignedDriver: null });
    }
    if (vehicle.assignedDriver) {
      await Driver.findByIdAndUpdate(vehicle.assignedDriver, { assignedVehicle: null });
    }
    
    // Create new assignment
    driver.assignedVehicle = vehicle._id;
    vehicle.assignedDriver = driver._id;
    
    await driver.save();
    await vehicle.save();
    
    res.json({ message: 'Vehicle assigned successfully', driver, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get driver's alcohol test history
router.get('/:id/tests', async (req, res) => {
  try {
    const tests = await AlcoholTest.find({ driver: req.params.id })
      .populate('vehicle')
      .sort({ timestamp: -1 });
    res.json(tests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fire driver manually
router.post('/:id/fire', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }
    
    driver.isFired = true;
    driver.status = 'FIRED';
    driver.isActive = false;
    
    // Remove vehicle assignment
    if (driver.assignedVehicle) {
      await Vehicle.findByIdAndUpdate(driver.assignedVehicle, { 
        assignedDriver: null,
        engineStatus: 'LOCKED'
      });
      driver.assignedVehicle = null;
    }
    
    await driver.save();
    
    // Create alert
    const alert = new Alert({
      type: 'DRIVER_FIRED',
      driver: driver._id,
      vehicle: driver.assignedVehicle,
      message: `Driver ${driver.name} has been fired manually`,
      severity: 'CRITICAL'
    });
    await alert.save();
    
    res.json({ message: 'Driver fired successfully', driver });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;