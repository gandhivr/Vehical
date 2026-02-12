// GPS Tracking Routes
const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const mongoose = require('mongoose');

// GPS Location Schema
const gpsLocationSchema = new mongoose.Schema({
    driverId: String,
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    latitude: Number,
    longitude: Number,
    accuracy: Number,
    speed: Number,
    heading: Number,
    timestamp: { type: Date, default: Date.now }
});

const GPSLocation = mongoose.model('GPSLocation', gpsLocationSchema);

// Update driver location
router.post('/update-location', async (req, res) => {
    try {
        const { driverId, latitude, longitude, accuracy, speed, heading } = req.body;
        
        console.log(`📍 GPS Update: ${driverId} - Lat: ${latitude}, Lng: ${longitude}`);
        
        // Find driver
        const driver = await Driver.findOne({ driverId });
        if (!driver) {
            return res.status(404).json({ error: 'Driver not found' });
        }
        
        // Save GPS location
        const gpsLocation = new GPSLocation({
            driverId,
            driver: driver._id,
            latitude,
            longitude,
            accuracy,
            speed,
            heading,
            timestamp: new Date()
        });
        
        await gpsLocation.save();
        
        // Update driver's current location
        await Driver.findOneAndUpdate(
            { driverId },
            {
                $set: {
                    'location.latitude': latitude,
                    'location.longitude': longitude,
                    'location.lastUpdated': new Date(),
                    'location.accuracy': accuracy,
                    'location.speed': speed
                }
            }
        );
        
        // Emit real-time update via Socket.IO
        const io = req.app.get('io');
        if (io) {
            io.emit('gps-update', {
                driverId,
                latitude,
                longitude,
                accuracy,
                speed,
                heading,
                timestamp: new Date()
            });
        }
        
        res.json({
            success: true,
            message: 'Location updated',
            location: { latitude, longitude, accuracy, speed }
        });
        
    } catch (error) {
        console.error('GPS update error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get driver's current location
router.get('/location/:driverId', async (req, res) => {
    try {
        const driver = await Driver.findOne({ driverId: req.params.driverId });
        
        if (!driver || !driver.location) {
            return res.status(404).json({ error: 'Location not found' });
        }
        
        res.json({
            driverId: driver.driverId,
            name: driver.name,
            location: driver.location,
            status: driver.status
        });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all drivers' locations (returns both drivers and vehicles)
router.get('/all-locations', async (req, res) => {
    try {
        const Vehicle = require('../models/Vehicle');
        const Driver = require('../models/Driver');
        
        const locations = [];
        
        // Get all drivers with GPS data
        const drivers = await Driver.find({ isActive: true });
        
        for (const driver of drivers) {
            if (driver.location && driver.location.latitude && driver.location.longitude) {
                locations.push({
                    vehicleId: driver.driverId,
                    driverId: driver.driverId,
                    driverName: driver.name,
                    latitude: driver.location.latitude,
                    longitude: driver.location.longitude,
                    address: driver.location.address || 'Unknown Location',
                    speed: driver.speed || 0,
                    heading: driver.heading || 0,
                    status: driver.status || 'Active',
                    lastUpdated: driver.location.lastUpdated || driver.updatedAt,
                    model: 'Driver',
                    type: 'driver'
                });
            }
        }
        
        // Also get vehicles with GPS data
        const vehicles = await Vehicle.find({ isActive: true })
            .populate('assignedDriver', 'name driverId status');
        
        for (const vehicle of vehicles) {
            const loc = vehicle.currentLocation || vehicle.location;
            
            if (loc && loc.latitude && loc.longitude) {
                locations.push({
                    vehicleId: vehicle.vehicleId,
                    driverId: vehicle.assignedDriver?.driverId || 'N/A',
                    driverName: vehicle.assignedDriver?.name || 'Unassigned',
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    address: loc.address || 'Unknown Location',
                    speed: vehicle.speed || 0,
                    heading: vehicle.heading || 0,
                    status: vehicle.status || 'Parked',
                    engineStatus: vehicle.engineStatus,
                    lastUpdated: vehicle.lastLocationUpdate || vehicle.updatedAt,
                    model: `${vehicle.make} ${vehicle.model}`,
                    type: 'vehicle'
                });
            }
        }
        
        console.log(`📍 Returning ${locations.length} locations (${drivers.length} drivers, ${vehicles.length} vehicles)`);
        res.json(locations);
        
    } catch (error) {
        console.error('Error fetching locations:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get location history
router.get('/history/:driverId', async (req, res) => {
    try {
        const { hours = 24 } = req.query;
        const since = new Date(Date.now() - hours * 60 * 60 * 1000);
        
        const history = await GPSLocation.find({
            driverId: req.params.driverId,
            timestamp: { $gte: since }
        }).sort({ timestamp: -1 }).limit(1000);
        
        res.json(history);
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
module.exports.GPSLocation = GPSLocation;
