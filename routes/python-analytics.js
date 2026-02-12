const express = require('express');
const router = express.Router();
const PythonBridge = require('../utils/python-bridge');

// Analyze alcohol test data using Python
router.post('/analyze-alcohol', async (req, res) => {
  try {
    const { driverId, timeRange } = req.body;
    
    // For demo purposes, use sample data if no real data is available
    const sampleAlcoholData = [
      { level: 0.02, timestamp: new Date(), driverId: 'DEMO001', driverName: 'John Doe' },
      { level: 0.05, timestamp: new Date(), driverId: 'DEMO002', driverName: 'Jane Smith' },
      { level: 0.01, timestamp: new Date(), driverId: 'DEMO003', driverName: 'Bob Johnson' },
      { level: 0.08, timestamp: new Date(), driverId: 'DEMO004', driverName: 'Alice Brown' }
    ];
    
    // Run Python analysis
    const analysis = await PythonBridge.analyzeAlcoholData(sampleAlcoholData);
    
    res.json({
      success: true,
      data: analysis,
      recordsAnalyzed: sampleAlcoholData.length,
      message: 'Analysis completed using sample data'
    });
    
  } catch (error) {
    console.error('Python alcohol analysis error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message,
      message: 'Failed to run alcohol analysis'
    });
  }
});

// Analyze driver behavior patterns
router.post('/analyze-behavior', async (req, res) => {
  try {
    const { driverId, timeRange } = req.body;
    
    // Generate sample behavior data for demo
    const sampleBehaviorData = [];
    const now = new Date();
    
    for (let i = 0; i < 20; i++) {
      sampleBehaviorData.push({
        timestamp: new Date(now.getTime() - (i * 60000)),
        speed: Math.random() * 80 + 20, // 20-100 km/h
        acceleration: (Math.random() - 0.5) * 4, // -2 to 2 m/s²
        steering_angle: (Math.random() - 0.5) * 90, // -45 to 45 degrees
        brake_pressure: Math.random() * 100, // 0-100%
        driverId: driverId || 'DEMO001'
      });
    }
    
    // Run Python behavior analysis
    const analysis = await PythonBridge.processDriverBehavior(sampleBehaviorData);
    
    res.json({
      success: true,
      data: analysis,
      recordsAnalyzed: sampleBehaviorData.length,
      message: 'Analysis completed using sample behavior data'
    });
    
  } catch (error) {
    console.error('Python behavior analysis error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message,
      message: 'Failed to run behavior analysis'
    });
  }
});

// Get Python analytics dashboard data
router.get('/dashboard-analytics/:driverId?', async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Sample alcohol data
    const alcoholData = [
      { level: 0.02, timestamp: new Date() },
      { level: 0.05, timestamp: new Date() },
      { level: 0.01, timestamp: new Date() },
      { level: 0.09, timestamp: new Date() }
    ];
    
    // Sample behavior data
    const behaviorData = [
      { speed: 85, acceleration: 2.5, steering_angle: 15, brake_pressure: 20 },
      { speed: 95, acceleration: -3.0, steering_angle: -10, brake_pressure: 80 },
      { speed: 60, acceleration: 1.0, steering_angle: 5, brake_pressure: 10 },
      { speed: 120, acceleration: 3.5, steering_angle: 25, brake_pressure: 5 }
    ];
    
    // Run both analyses
    const [alcoholAnalysis, behaviorAnalysis] = await Promise.all([
      PythonBridge.analyzeAlcoholData(alcoholData),
      PythonBridge.processDriverBehavior(behaviorData)
    ]);
    
    res.json({
      success: true,
      data: {
        alcohol: alcoholAnalysis,
        behavior: behaviorAnalysis,
        timestamp: new Date().toISOString(),
        message: 'Dashboard analytics completed using sample data'
      }
    });
    
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message,
      message: 'Failed to run dashboard analytics'
    });
  }
});

module.exports = router;