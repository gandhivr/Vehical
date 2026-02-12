const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendAdminLoginNotification } = require('../utils/email-service');
const router = express.Router();

// Simple admin authentication (in production, use proper user management)
const ADMIN_CREDENTIALS = {
  username: 'admin',
  email: 'vrajgandhi06@gmail.com',
  password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password
};

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (username !== ADMIN_CREDENTIALS.username) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValidPassword = await bcrypt.compare(password, ADMIN_CREDENTIALS.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { username: ADMIN_CREDENTIALS.username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Send email notification to admin
    const loginTime = new Date().toLocaleString();
    const ipAddress = req.ip || req.connection.remoteAddress;
    
    sendAdminLoginNotification(ADMIN_CREDENTIALS.email, loginTime, ipAddress)
      .catch(err => console.error('Email notification failed:', err));
    
    res.json({
      success: true,
      token,
      user: { username: ADMIN_CREDENTIALS.username, role: 'admin' }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Verify token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

module.exports = router;
module.exports.authenticateToken = authenticateToken;