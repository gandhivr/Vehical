// Admin Control Routes
const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const AlcoholTest = require('../models/AlcoholTest');
const Alert = require('../models/Alert');

// Emergency Unlock - Immediately unlock engine and reset driver
router.post('/emergency-unlock', async (req, res) => {
  try {
    console.log('🚨 ADMIN EMERGENCY UNLOCK initiated');
    
    // Reset Driver DR001
    const driver = await Driver.findOneAndUpdate(
      { driverId: 'DR001' },
      {
        $set: {
          status: 'SAFE',
          isFired: false,
          isActive: true,
          drunkAttempts: 0,
          lastAlcoholTest: null,
          lastTestResult: 'PASS'
        }
      },
      { new: true }
    );
    
    // Unlock Vehicle VH001
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicleId: 'VH001' },
      {
        $set: {
          engineStatus: 'UNLOCKED',
          isLocked: false,
          lockReason: null,
          lastLockTime: null
        }
      },
      { new: true }
    );
    
    // Log admin action
    const adminAlert = new Alert({
      type: 'ADMIN_EMERGENCY_UNLOCK',
      severity: 'INFO',
      message: 'Admin performed emergency unlock - Engine unlocked, driver activated',
      driverId: 'DR001',
      vehicleId: 'VH001',
      timestamp: new Date(),
      isResolved: true
    });
    await adminAlert.save();
    
    console.log('✅ Emergency unlock completed');
    
    res.json({
      success: true,
      message: 'Emergency unlock completed successfully',
      driver: {
        id: driver.driverId,
        status: driver.status,
        isFired: driver.isFired,
        drunkAttempts: driver.drunkAttempts
      },
      vehicle: {
        id: vehicle.vehicleId,
        engineStatus: vehicle.engineStatus,
        isLocked: vehicle.isLocked
      }
    });
    
  } catch (error) {
    console.error('❌ Emergency unlock error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Full System Reset - Clear all data and reset everything
router.post('/full-reset', async (req, res) => {
  try {
    console.log('🔄 ADMIN FULL SYSTEM RESET initiated');
    
    // Reset Driver DR001
    const driver = await Driver.findOneAndUpdate(
      { driverId: 'DR001' },
      {
        $set: {
          status: 'SAFE',
          isFired: false,
          isActive: true,
          drunkAttempts: 0,
          lastAlcoholTest: null,
          lastTestResult: 'PASS'
        }
      },
      { new: true }
    );
    
    // Unlock Vehicle VH001
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicleId: 'VH001' },
      {
        $set: {
          engineStatus: 'UNLOCKED',
          isLocked: false,
          lockReason: null,
          lastLockTime: null
        }
      },
      { new: true }
    );
    
    // Clear recent failed alcohol tests
    const deletedTests = await AlcoholTest.deleteMany({
      driverId: 'DR001',
      result: 'FAIL',
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    
    // Clear critical alerts
    const deletedAlerts = await Alert.deleteMany({
      $or: [
        { type: 'DRIVER_FIRED' },
        { type: 'ENGINE_LOCKED' },
        { type: 'ALCOHOL_DETECTED', severity: 'CRITICAL' }
      ],
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    
    // Log admin action
    const adminAlert = new Alert({
      type: 'ADMIN_FULL_RESET',
      severity: 'INFO',
      message: `Admin performed full system reset - Cleared ${deletedTests.deletedCount} tests and ${deletedAlerts.deletedCount} alerts`,
      driverId: 'DR001',
      vehicleId: 'VH001',
      timestamp: new Date(),
      isResolved: true
    });
    await adminAlert.save();
    
    console.log('✅ Full system reset completed');
    
    res.json({
      success: true,
      message: 'Full system reset completed successfully',
      cleared: {
        tests: deletedTests.deletedCount,
        alerts: deletedAlerts.deletedCount
      },
      driver: {
        id: driver.driverId,
        status: driver.status,
        isFired: driver.isFired,
        drunkAttempts: driver.drunkAttempts
      },
      vehicle: {
        id: vehicle.vehicleId,
        engineStatus: vehicle.engineStatus,
        isLocked: vehicle.isLocked
      }
    });
    
  } catch (error) {
    console.error('❌ Full reset error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Activate Driver
router.post('/activate-driver', async (req, res) => {
  try {
    const { driverId } = req.body;
    
    const driver = await Driver.findOneAndUpdate(
      { driverId: driverId || 'DR001' },
      {
        $set: {
          status: 'SAFE',
          isFired: false,
          isActive: true,
          lastTestResult: 'PASS'
        }
      },
      { new: true }
    );
    
    if (!driver) {
      return res.status(404).json({
        success: false,
        error: 'Driver not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Driver activated successfully',
      driver: {
        id: driver.driverId,
        name: driver.name,
        status: driver.status,
        isFired: driver.isFired,
        isActive: driver.isActive
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Clear Drunk Attempts
router.post('/clear-attempts', async (req, res) => {
  try {
    const { driverId } = req.body;
    
    const driver = await Driver.findOneAndUpdate(
      { driverId: driverId || 'DR001' },
      {
        $set: {
          drunkAttempts: 0,
          status: 'SAFE'
        }
      },
      { new: true }
    );
    
    if (!driver) {
      return res.status(404).json({
        success: false,
        error: 'Driver not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Drunk attempts cleared successfully',
      driver: {
        id: driver.driverId,
        name: driver.name,
        drunkAttempts: driver.drunkAttempts,
        status: driver.status
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Unlock Vehicle
router.post('/unlock-vehicle', async (req, res) => {
  try {
    const { vehicleId } = req.body;
    
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicleId: vehicleId || 'VH001' },
      {
        $set: {
          engineStatus: 'UNLOCKED',
          isLocked: false,
          lockReason: null,
          lastLockTime: null
        }
      },
      { new: true }
    );
    
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        error: 'Vehicle not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Vehicle unlocked successfully',
      vehicle: {
        id: vehicle.vehicleId,
        model: vehicle.model,
        engineStatus: vehicle.engineStatus,
        isLocked: vehicle.isLocked
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get System Status
router.get('/status', async (req, res) => {
  try {
    // Get driver status
    const driver = await Driver.findOne({ driverId: 'DR001' });
    
    // Get vehicle status
    const vehicle = await Vehicle.findOne({ vehicleId: 'VH001' });
    
    // Get recent tests
    const recentTests = await AlcoholTest.find({ driverId: 'DR001' })
      .sort({ timestamp: -1 })
      .limit(5);
    
    // Get recent alerts
    const recentAlerts = await Alert.find({
      $or: [{ driverId: 'DR001' }, { vehicleId: 'VH001' }]
    })
      .sort({ timestamp: -1 })
      .limit(10);
    
    res.json({
      success: true,
      driver: driver ? {
        id: driver.driverId,
        name: driver.name,
        status: driver.status,
        isFired: driver.isFired,
        isActive: driver.isActive,
        drunkAttempts: driver.drunkAttempts
      } : null,
      vehicle: vehicle ? {
        id: vehicle.vehicleId,
        model: vehicle.model,
        engineStatus: vehicle.engineStatus,
        isLocked: vehicle.isLocked
      } : null,
      recentTests: recentTests.map(test => ({
        alcoholLevel: test.alcoholLevel,
        rawSensorValue: test.rawSensorValue,
        result: test.result,
        timestamp: test.timestamp
      })),
      recentAlerts: recentAlerts.map(alert => ({
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        timestamp: alert.timestamp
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