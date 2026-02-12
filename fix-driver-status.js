const mongoose = require('mongoose');
const Driver = require('./models/Driver');
require('dotenv').config();

async function fixDriverStatus() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
    
    console.log('🔧 Fixing driver DR001 status...');
    
    // Reset driver DR001 to active status
    const result = await Driver.updateOne(
      { driverId: 'DR001' },
      {
        $set: {
          isFired: false,
          isActive: true,
          status: 'SAFE',
          drunkAttempts: 0
        }
      }
    );
    
    if (result.modifiedCount > 0) {
      console.log('✅ Driver DR001 status fixed!');
      console.log('   - isFired: false');
      console.log('   - isActive: true');
      console.log('   - status: SAFE');
      console.log('   - drunkAttempts: 0');
    } else {
      console.log('❌ Driver DR001 not found or already fixed');
    }
    
    // Verify the fix
    const driver = await Driver.findOne({ driverId: 'DR001' });
    if (driver) {
      console.log('\n📊 Current DR001 Status:');
      console.log(`   Name: ${driver.name}`);
      console.log(`   Status: ${driver.status}`);
      console.log(`   Active: ${driver.isActive}`);
      console.log(`   Fired: ${driver.isFired}`);
      console.log(`   Drunk Attempts: ${driver.drunkAttempts}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🎉 Driver status fixed! Your ESP32 data should now work.');
  }
}

fixDriverStatus();