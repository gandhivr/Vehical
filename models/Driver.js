const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  driverId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phone: {
    type: String,
    required: true
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true
  },
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  },
  status: {
    type: String,
    enum: ['SAFE', 'DRUNK', 'WARNING', 'FIRED'],
    default: 'SAFE'
  },
  drunkAttempts: {
    type: Number,
    default: 0,
    max: 4
  },
  isFired: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastAlcoholTest: {
    level: Number,
    timestamp: Date,
    result: String
  },
  currentVitals: {
    heartRate: Number,
    temperature: Number,
    alcoholLevel: Number,
    lastUpdated: Date
  }
}, {
  timestamps: true
});

// Middleware to check if driver should be fired
driverSchema.pre('save', function(next) {
  if (this.drunkAttempts >= 4 && !this.isFired) {
    this.isFired = true;
    this.status = 'FIRED';
    this.isActive = false;
    this.assignedVehicle = null;
  }
  next();
});

module.exports = mongoose.model('Driver', driverSchema);