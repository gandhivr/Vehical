const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIo = require('socket.io');
const http = require('http');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const driverRoutes = require('./routes/drivers');
const vehicleRoutes = require('./routes/vehicles');
const sensorRoutes = require('./routes/sensors');
const dashboardRoutes = require('./routes/dashboard');
const pythonAnalyticsRoutes = require('./routes/python-analytics');
const adminRoutes = require('./routes/admin');
const smartSensorRoutes = require('./routes/smart-sensors');
const gpsRoutes = require('./routes/gps');
const routesRoutes = require('./routes/routes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/python-analytics', pythonAnalyticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/smart-sensors', smartSensorRoutes);
app.use('/api/gps', gpsRoutes);
app.use('/api/routes', routesRoutes);

// Root route redirect to landing page
app.get('/', (req, res) => {
  res.redirect('/landing.html');
});

// Redirect old pages to new modern versions
app.get('/index.html', (req, res) => {
  res.redirect('/modern-dashboard.html');
});

app.get('/login.html', (req, res) => {
  res.redirect('/modern-login.html');
});

app.get('/admin-login.html', (req, res) => {
  res.redirect('/modern-login.html');
});

app.get('/faculty-login.html', (req, res) => {
  res.redirect('/modern-login.html');
});

app.get('/driver-portal.html', (req, res) => {
  res.redirect('/modern-driver-portal.html');
});

// Make io available to routes
app.set('io', io);

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('sensor-data', (data) => {
    // Broadcast sensor data to all connected clients
    io.emit('real-time-data', data);
  });
  
  // Handle driver location updates
  socket.on('driver-location-update', (data) => {
    console.log('📍 Driver location update:', data.driverId, data.latitude, data.longitude);
    
    // Broadcast to all admin dashboards
    io.emit('live-location-update', data);
    
    // Also emit to specific room if needed
    socket.broadcast.emit('driver-location-changed', data);
  });
  
  // Join driver-specific room
  socket.on('join-driver-room', (driverId) => {
    socket.join(`driver-${driverId}`);
    console.log(`Driver ${driverId} joined their room`);
  });
  
  // Join admin room
  socket.on('join-admin-room', () => {
    socket.join('admin-room');
    console.log('Admin joined admin room');
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Local access: http://localhost:${PORT}`);
  console.log(`Network access: http://YOUR_IP:${PORT}`);
  console.log(`Run 'node setup-network-access.js' to see your network IP`);
});