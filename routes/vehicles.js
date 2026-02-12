const express = require('express');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const router = express.Router();

// Get all vehicles
router.get('/', async (req, res) => {
  try {
    const vehicles = await Vehicle.find().populate('assignedDriver');
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get vehicle by ID
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('assignedDriver');
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new vehicle
router.post('/', async (req, res) => {
  try {
    const vehicle = new Vehicle(req.body);
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update vehicle
router.put('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get available vehicles (not assigned to any driver)
router.get('/available/list', async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ assignedDriver: null, isActive: true });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Manually lock/unlock vehicle engine
router.post('/:id/engine/:action', async (req, res) => {
  try {
    const { action } = req.params;
    if (!['lock', 'unlock'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action. Use lock or unlock' });
    }
    
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    
    vehicle.engineStatus = action === 'lock' ? 'LOCKED' : 'UNLOCKED';
    await vehicle.save();
    
    res.json({ 
      message: `Vehicle engine ${action}ed successfully`, 
      vehicle,
      engineStatus: vehicle.engineStatus 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;