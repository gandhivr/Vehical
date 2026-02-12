const express = require('express');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const AlcoholTest = require('../models/AlcoholTest');
const Alert = require('../models/Alert');
const router = express.Router();

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const totalDrivers = await Driver.countDocuments();
    const activeDrivers = await Driver.countDocuments({ isActive: true });
    const firedDrivers = await Driver.countDocuments({ isFired: true });
    const drunkDrivers = await Driver.countDocuments({ status: 'DRUNK' });
    
    const totalVehicles = await Vehicle.countDocuments();
    const lockedVehicles = await Vehicle.countDocuments({ engineStatus: 'LOCKED' });
    
    const todayTests = await AlcoholTest.countDocuments({
      timestamp: { $gte: new Date().setHours(0, 0, 0, 0) }
    });
    
    const failedTests = await AlcoholTest.countDocuments({
      result: 'FAIL',
      timestamp: { $gte: new Date().setHours(0, 0, 0, 0) }
    });
    
    const unreadAlerts = await Alert.countDocuments({ isRead: false });
    
    res.json({
      drivers: {
        total: totalDrivers,
        active: activeDrivers,
        fired: firedDrivers,
        drunk: drunkDrivers
      },
      vehicles: {
        total: totalVehicles,
        locked: lockedVehicles,
        available: totalVehicles - lockedVehicles
      },
      tests: {
        today: todayTests,
        failed: failedTests,
        successRate: todayTests > 0 ? ((todayTests - failedTests) / todayTests * 100).toFixed(1) : 100
      },
      alerts: {
        unread: unreadAlerts
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent alerts
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate('driver', 'name driverId')
      .populate('vehicle', 'vehicleId licensePlate')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark alert as read
router.put('/alerts/:id/read', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id, 
      { isRead: true }, 
      { new: true }
    );
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    
    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available sober drivers for replacement
router.get('/available-drivers', async (req, res) => {
  try {
    const availableDrivers = await Driver.find({
      isActive: true,
      isFired: false,
      status: { $in: ['SAFE', 'WARNING'] },
      assignedVehicle: null
    });
    
    res.json(availableDrivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent alcohol tests for charts
router.get('/tests/recent', async (req, res) => {
  try {
    const { hours = 24 } = req.query;
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const tests = await AlcoholTest.find({
      timestamp: { $gte: startTime }
    })
    .populate('driver', 'name driverId')
    .populate('vehicle', 'vehicleId licensePlate')
    .sort({ timestamp: -1 });
    
    res.json(tests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get driver performance analytics
router.get('/analytics/drivers', async (req, res) => {
  try {
    const driverAnalytics = await Driver.aggregate([
      {
        $lookup: {
          from: 'alcoholtests',
          localField: '_id',
          foreignField: 'driver',
          as: 'tests'
        }
      },
      {
        $project: {
          name: 1,
          driverId: 1,
          status: 1,
          drunkAttempts: 1,
          totalTests: { $size: '$tests' },
          failedTests: {
            $size: {
              $filter: {
                input: '$tests',
                cond: { $eq: ['$$this.result', 'FAIL'] }
              }
            }
          }
        }
      },
      {
        $addFields: {
          successRate: {
            $cond: {
              if: { $gt: ['$totalTests', 0] },
              then: {
                $multiply: [
                  { $divide: [{ $subtract: ['$totalTests', '$failedTests'] }, '$totalTests'] },
                  100
                ]
              },
              else: 100
            }
          }
        }
      }
    ]);
    
    res.json(driverAnalytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;