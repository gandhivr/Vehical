const express = require('express');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const AlcoholTest = require('../models/AlcoholTest');
const Alert = require('../models/Alert');
const router = express.Router();

const ALCOHOL_THRESHOLD = parseFloat(process.env.ALCOHOL_THRESHOLD) || 0.08;
const MAX_DRUNK_ATTEMPTS = parseInt(process.env.MAX_DRUNK_ATTEMPTS) || 4;

// Process sensor data from IoT device
router.post('/data', async (req, res) => {
  try {
    const { vehicleId, driverId, alcoholLevel, heartRate, temperature, location } = req.body;
    
    const driver = await Driver.findOne({ driverId });
    const vehicle = await Vehicle.findOne({ vehicleId });
    
    if (!driver || !vehicle) {
      return res.status(404).json({ error: 'Driver or vehicle not found' });
    }
    
    if (driver.isFired) {
      return res.status(403).json({ 
        error: 'Driver is fired and cannot operate vehicles',
        action: 'DENY_ACCESS'
      });
    }
    
    // Determine test result
    let result = 'PASS';
    let engineAction = 'UNLOCKED';
    let driverStatus = 'SAFE';
    
    if (alcoholLevel >= ALCOHOL_THRESHOLD) {
      result = 'FAIL';
      engineAction = 'LOCKED';
      driverStatus = 'DRUNK';
      
      // Increment drunk attempts
      driver.drunkAttempts += 1;
      
      // Create alert
      const alertType = driver.drunkAttempts >= MAX_DRUNK_ATTEMPTS ? 'DRIVER_FIRED' : 'ALCOHOL_DETECTED';
      const severity = driver.drunkAttempts >= MAX_DRUNK_ATTEMPTS ? 'CRITICAL' : 'HIGH';
      
      const alert = new Alert({
        type: alertType,
        driver: driver._id,
        vehicle: vehicle._id,
        message: `Alcohol detected: ${alcoholLevel}% BAC. Attempt ${driver.drunkAttempts}/${MAX_DRUNK_ATTEMPTS}`,
        severity,
        data: { alcoholLevel, heartRate, temperature, drunkAttempts: driver.drunkAttempts }
      });
      await alert.save();
      
    } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
      result = 'WARNING';
      engineAction = 'UNLOCKED';
      driverStatus = 'WARNING';
    }
    
    // Update driver status and vitals
    driver.status = driverStatus;
    driver.lastAlcoholTest = {
      level: alcoholLevel,
      timestamp: new Date(),
      result
    };
    driver.currentVitals = {
      heartRate,
      temperature,
      alcoholLevel,
      lastUpdated: new Date()
    };
    
    await driver.save();
    
    // Update vehicle
    vehicle.engineStatus = engineAction;
    vehicle.sensorData = {
      alcoholLevel,
      heartRate,
      temperature,
      lastUpdated: new Date()
    };
    
    if (location) {
      vehicle.location = {
        latitude: location.lat,
        longitude: location.lng,
        lastUpdated: new Date()
      };
    }
    
    await vehicle.save();
    
    // Record alcohol test
    const alcoholTest = new AlcoholTest({
      driver: driver._id,
      vehicle: vehicle._id,
      alcoholLevel,
      heartRate,
      temperature,
      result,
      engineAction,
      location: location ? { latitude: location.lat, longitude: location.lng } : undefined
    });
    await alcoholTest.save();
    
    // Emit real-time data via Socket.IO
    const io = req.app.get('io');
    io.emit('sensor-update', {
      driverId: driver.driverId,
      vehicleId: vehicle.vehicleId,
      alcoholLevel,
      heartRate,
      temperature,
      result,
      engineAction,
      driverStatus,
      drunkAttempts: driver.drunkAttempts,
      timestamp: new Date()
    });
    
    res.json({
      success: true,
      result,
      engineAction,
      driverStatus,
      drunkAttempts: driver.drunkAttempts,
      maxAttempts: MAX_DRUNK_ATTEMPTS,
      isFired: driver.isFired,
      message: driver.isFired ? 'Driver has been fired due to repeated violations' : 'Test completed'
    });
    
  } catch (error) {
    console.error('Sensor data processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get real-time sensor data for dashboard
router.get('/realtime', async (req, res) => {
  try {
    const drivers = await Driver.find({ isActive: true }).populate('assignedVehicle');
    const realtimeData = drivers.map(driver => ({
      driverId: driver.driverId,
      name: driver.name,
      status: driver.status,
      drunkAttempts: driver.drunkAttempts,
      maxAttempts: MAX_DRUNK_ATTEMPTS,
      vitals: driver.currentVitals,
      vehicle: driver.assignedVehicle ? {
        vehicleId: driver.assignedVehicle.vehicleId,
        licensePlate: driver.assignedVehicle.licensePlate,
        engineStatus: driver.assignedVehicle.engineStatus,
        sensorData: driver.assignedVehicle.sensorData
      } : null
    }));
    
    res.json(realtimeData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;