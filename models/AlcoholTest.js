const mongoose = require('mongoose');

const alcoholTestSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  driverId: {
    type: String,
    required: true
  },
  vehicleId: {
    type: String,
    required: true
  },
  alcoholLevel: {
    type: Number,
    required: true
  },
  rawSensorValue: {
    type: Number,
    required: true
  },
  heartRate: {
    type: Number,
    required: true
  },
  temperature: {
    type: Number,
    required: true
  },
  result: {
    type: String,
    enum: ['PASS', 'FAIL', 'WARNING'],
    required: true
  },
  engineAction: {
    type: String,
    enum: ['UNLOCKED', 'LOCKED', 'NO_ACTION'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  location: {
    latitude: Number,
    longitude: Number
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AlcoholTest', alcoholTestSchema);