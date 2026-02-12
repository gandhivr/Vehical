console.log('Node.js is working!');
console.log('Current directory:', process.cwd());
console.log('Node version:', process.version);

// Test if we can require mongoose
try {
  const mongoose = require('mongoose');
  console.log('✅ Mongoose is available');
} catch (error) {
  console.log('❌ Mongoose not found:', error.message);
}

// Test MongoDB connection
async function testConnection() {
  try {
    const mongoose = require('mongoose');
    await mongoose.connect('mongodb://localhost:27017/driver_management');
    console.log('✅ MongoDB connection successful');
    
    // Check if collections exist
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📊 Available collections:', collections.map(c => c.name));
    
    await mongoose.disconnect();
  } catch (error) {
    console.log('❌ MongoDB connection failed:', error.message);
  }
}

testConnection();