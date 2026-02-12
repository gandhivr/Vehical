const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    unique: true
  },
  make: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  licensePlate: {
    type: String,
    required: true,
    unique: true
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  engineStatus: {
    type: String,
    enum: ['LOCKED', 'UNLOCKED', 'RUNNING'],
    default: 'LOCKED'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sensorData: {
    alcoholLevel: Number,
    heartRate: Number,
    temperature: Number,
    lastUpdated: Date
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    lastUpdated: Date
  },
  currentLocation: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  speed: {
    type: Number,
    default: 0
  },
  heading: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['En Route', 'Parked', 'Loading', 'Delivered', 'Maintenance'],
    default: 'Parked'
  },
  lastLocationUpdate: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Vehicle', vehicleSchema);