// Smart Alcohol Detection System - No Firing, Continuous Monitoring
const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const AlcoholTest = require('../models/AlcoholTest');
const Alert = require('../models/Alert');
const { sendAlcoholAlert } = require('../utils/email-service');

// Smart alcohol detection endpoint
router.post('/smart-data', async (req, res) => {
  try {
    const { vehicleId, driverId, alcoholLevel, rawSensorValue, heartRate, temperature } = req.body;
    
    console.log(`🧠 Smart Detection - Raw: ${rawSensorValue}, Alcohol: ${(alcoholLevel * 100).toFixed(3)}%`);
    
    // Find driver and vehicle
    const driver = await Driver.findOne({ driverId });
    const vehicle = await Vehicle.findOne({ vehicleId });
    
    if (!driver || !vehicle) {
      return res.status(404).json({
        success: false,
        error: 'Driver or vehicle not found'
      });
    }
    
    // SMART DETECTION LOGIC
    const ALCOHOL_THRESHOLD = 1000; // Raw sensor threshold
    const FRESH_AIR_THRESHOLD = 500; // Fresh air threshold
    
    let engineAction = 'UNLOCKED';
    let driverStatus = 'SAFE';
    let testResult = 'PASS';
    let alertType = null;
    let alertMessage = '';
    
    // Check alcohol level
    if (rawSensorValue >= ALCOHOL_THRESHOLD) {
      // ALCOHOL DETECTED - LOCK ENGINE
      engineAction = 'LOCKED';
      driverStatus = 'DRUNK_DETECTED';
      testResult = 'FAIL';
      alertType = 'ALCOHOL_DETECTED';
      alertMessage = `🚨 ALCOHOL DETECTED: Driver ${driverId} - Raw: ${rawSensorValue} (≥${ALCOHOL_THRESHOLD}). Engine LOCKED until fresh air detected.`;
      
      console.log(`🔒 ALCOHOL DETECTED - Engine LOCKED`);
      
      // Send email alert to admin and driver
      sendAlcoholAlert(
        { name: driver.name, email: driver.email, driverId: driver.driverId },
        { rawSensorValue, alcoholLevel, timestamp: new Date() }
      ).catch(err => console.error('Email alert failed:', err));
      
    } else if (rawSensorValue <= FRESH_AIR_THRESHOLD) {
      // FRESH AIR DETECTED - UNLOCK ENGINE
      engineAction = 'UNLOCKED';
      driverStatus = 'SAFE';
      testResult = 'PASS';
      
      // Check if engine was previously locked
      if (vehicle.engineStatus === 'LOCKED') {
        alertType = 'FRESH_AIR_DETECTED';
        alertMessage = `✅ FRESH AIR DETECTED: Driver ${driverId} - Raw: ${rawSensorValue} (≤${FRESH_AIR_THRESHOLD}). Engine AUTO-UNLOCKED.`;
        console.log(`🔓 FRESH AIR DETECTED - Engine UNLOCKED`);
      }
      
    } else {
      // INTERMEDIATE LEVEL - MAINTAIN CURRENT STATE
      engineAction = vehicle.engineStatus || 'UNLOCKED';
      driverStatus = (rawSensorValue > 700) ? 'WARNING' : 'SAFE';
      testResult = 'PASS';
      console.log(`⚠️ INTERMEDIATE LEVEL - Maintaining current state`);
    }
    
    // Update driver status (NEVER FIRE THE DRIVER)
    await Driver.findOneAndUpdate(
      { driverId },
      {
        $set: {
          status: driverStatus,
          isActive: true, // Always keep active
          isFired: false, // Never fire
          lastAlcoholTest: new Date(),
          lastTestResult: testResult
        }
      }
    );
    
    // Update vehicle engine status
    await Vehicle.findOneAndUpdate(
      { vehicleId },
      {
        $set: {
          engineStatus: engineAction,
          isLocked: engineAction === 'LOCKED',
          lockReason: engineAction === 'LOCKED' ? 'Alcohol detected' : null,
          lastLockTime: engineAction === 'LOCKED' ? new Date() : null
        }
      }
    );
    
    // Save alcohol test record
    const alcoholTest = new AlcoholTest({
      driver: driver._id,
      vehicle: vehicle._id,
      driverId,
      vehicleId,
      alcoholLevel,
      rawSensorValue,
      heartRate,
      temperature,
      result: testResult,
      engineAction: engineAction,
      timestamp: new Date()
    });
    await alcoholTest.save();
    
    // Create admin alert if needed
    if (alertType) {
      const alert = new Alert({
        type: alertType,
        severity: alertType === 'ALCOHOL_DETECTED' ? 'HIGH' : 'MEDIUM',
        message: alertMessage,
        driver: driver._id,
        vehicle: vehicle._id,
        timestamp: new Date(),
        isResolved: alertType === 'FRESH_AIR_DETECTED'
      });
      await alert.save();
      
      // Emit real-time alert to admin dashboard
      const io = req.app.get('io');
      if (io) {
        io.emit('admin-alert', {
          type: alertType,
          message: alertMessage,
          driverId,
          vehicleId,
          rawSensorValue,
          alcoholLevel,
          engineAction,
          timestamp: new Date()
        });
      }
    }
    
    // Emit real-time sensor update
    const io = req.app.get('io');
    if (io) {
      io.emit('sensor-update', {
        driverId,
        vehicleId,
        rawSensorValue,
        alcoholLevel,
        result: testResult,
        engineAction,
        driverStatus,
        timestamp: new Date()
      });
    }
    
    console.log(`✅ Smart Detection Complete - Engine: ${engineAction}, Driver: ${driverStatus}`);
    
    res.json({
      success: true,
      result: testResult,
      engineAction,
      driverStatus,
      rawSensorValue,
      alcoholLevel,
      message: 'Smart detection completed - ESP32 continues monitoring',
      smartSystem: {
        alcoholThreshold: ALCOHOL_THRESHOLD,
        freshAirThreshold: FRESH_AIR_THRESHOLD,
        continuousMonitoring: true,
        noFiringSystem: true
      }
    });
    
  } catch (error) {
    console.error('❌ Smart detection error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get smart system status
router.get('/smart-status', async (req, res) => {
  try {
    const driver = await Driver.findOne({ driverId: 'DR001' });
    const vehicle = await Vehicle.findOne({ vehicleId: 'VH001' });
    const recentTests = await AlcoholTest.find({ driverId: 'DR001' })
      .sort({ timestamp: -1 })
      .limit(10);
    
    res.json({
      success: true,
      smartSystem: {
        alcoholThreshold: 1000,
        freshAirThreshold: 500,
        continuousMonitoring: true,
        noFiringSystem: true
      },
      driver: driver ? {
        id: driver.driverId,
        name: driver.name,
        status: driver.status,
        isActive: driver.isActive,
        isFired: driver.isFired, // Should always be false
        lastTest: driver.lastAlcoholTest
      } : null,
      vehicle: vehicle ? {
        id: vehicle.vehicleId,
        model: vehicle.model,
        engineStatus: vehicle.engineStatus,
        isLocked: vehicle.isLocked,
        lockReason: vehicle.lockReason
      } : null,
      recentTests: recentTests.map(test => ({
        rawSensorValue: test.rawSensorValue,
        alcoholLevel: test.alcoholLevel,
        result: test.result,
        timestamp: test.timestamp
      }))
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;