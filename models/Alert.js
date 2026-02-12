const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['ALCOHOL_DETECTED', 'DRIVER_FIRED', 'FINAL_WARNING', 'ENGINE_LOCKED', 'SYSTEM_ERROR'],
    required: true
  },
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
  message: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  data: {
    alcoholLevel: Number,
    heartRate: Number,
    temperature: Number,
    drunkAttempts: Number
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Alert', alertSchema);