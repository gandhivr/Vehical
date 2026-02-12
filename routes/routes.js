// Route Assignment API
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Route Assignment Schema
const routeAssignmentSchema = new mongoose.Schema({
    driverId: { type: String, required: true },
    driverName: String,
    destination: {
        name: String,
        address: String,
        latitude: Number,
        longitude: Number
    },
    assignedBy: String,
    assignedAt: { type: Date, default: Date.now },
    status: { type: String, default: 'assigned' }, // assigned, in-progress, completed, cancelled
    startedAt: Date,
    completedAt: Date,
    notes: String
});

const RouteAssignment = mongoose.model('RouteAssignment', routeAssignmentSchema);

// Assign route to driver
router.post('/assign', async (req, res) => {
    try {
        const { driverId, driverName, destination, assignedBy, notes } = req.body;
        
        console.log(`📍 Assigning route to ${driverId}:`, destination.name);
        
        // Create route assignment
        const assignment = new RouteAssignment({
            driverId,
            driverName,
            destination,
            assignedBy,
            notes,
            status: 'assigned'
        });
        
        await assignment.save();
        
        // Emit via Socket.IO to driver
        const io = req.app.get('io');
        if (io) {
            io.to(`driver-${driverId}`).emit('route-assigned', {
                assignmentId: assignment._id,
                destination: destination,
                assignedBy: assignedBy,
                notes: notes
            });
            
            console.log(`✅ Route assignment sent to driver ${driverId}`);
        }
        
        res.json({
            success: true,
            message: 'Route assigned successfully',
            assignment: assignment
        });
        
    } catch (error) {
        console.error('Route assignment error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get assigned route for driver
router.get('/assigned/:driverId', async (req, res) => {
    try {
        const assignment = await RouteAssignment.findOne({
            driverId: req.params.driverId,
            status: { $in: ['assigned', 'in-progress'] }
        }).sort({ assignedAt: -1 });
        
        if (!assignment) {
            return res.json({ route: null });
        }
        
        res.json({ route: assignment });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update route status
router.put('/status/:assignmentId', async (req, res) => {
    try {
        const { status } = req.body;
        const update = { status };
        
        if (status === 'in-progress') {
            update.startedAt = new Date();
        } else if (status === 'completed') {
            update.completedAt = new Date();
        }
        
        const assignment = await RouteAssignment.findByIdAndUpdate(
            req.params.assignmentId,
            update,
            { new: true }
        );
        
        res.json({ success: true, assignment });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all route assignments
router.get('/all', async (req, res) => {
    try {
        const { status, driverId } = req.query;
        const query = {};
        
        if (status) query.status = status;
        if (driverId) query.driverId = driverId;
        
        const assignments = await RouteAssignment.find(query)
            .sort({ assignedAt: -1 })
            .limit(100);
        
        res.json(assignments);
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel route assignment
router.delete('/:assignmentId', async (req, res) => {
    try {
        const assignment = await RouteAssignment.findByIdAndUpdate(
            req.params.assignmentId,
            { status: 'cancelled' },
            { new: true }
        );
        
        // Notify driver
        const io = req.app.get('io');
        if (io) {
            io.to(`driver-${assignment.driverId}`).emit('route-cancelled', {
                assignmentId: assignment._id
            });
        }
        
        res.json({ success: true, assignment });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
module.exports.RouteAssignment = RouteAssignment;
