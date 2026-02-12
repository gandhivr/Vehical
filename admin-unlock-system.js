// Admin Unlock and Reset System
const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');
const AlcoholTest = require('./models/AlcoholTest');
const Alert = require('./models/Alert');

console.log('🔧 ADMIN UNLOCK & RESET SYSTEM');
console.log('===============================');

// Connect to MongoDB with correct database name
mongoose.connect('mongodb://localhost:27017/driver_management')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

async function adminUnlockAndReset() {
  try {
    console.log('\n🚨 ADMIN EMERGENCY UNLOCK PROCEDURE');
    console.log('====================================');
    
    // 1. Reset Driver DR001 (ESP32 driver)
    console.log('1️⃣ Resetting Driver DR001...');
    const driver = await Driver.findOneAndUpdate(
      { driverId: 'DR001' },
      {
        $set: {
          status: 'SAFE',
          isFired: false,
          isActive: true,
          drunkAttempts: 0,
          lastAlcoholTest: null,
          lastTestResult: 'PASS'
        }
      },
      { new: true, upsert: true }
    );
    
    if (driver) {
      console.log('   ✅ Driver DR001 reset successfully');
      console.log(`   📋 Name: ${driver.name}`);
      console.log(`   🟢 Status: ${driver.status}`);
      console.log(`   🔓 Active: ${driver.isActive}`);
      console.log(`   ❌ Fired: ${driver.isFired}`);
      console.log(`   🍺 Drunk Attempts: ${driver.drunkAttempts}`);
    } else {
      console.log('   ❌ Driver DR001 not found');
    }
    
    // 2. Unlock Vehicle VH001 (ESP32 vehicle)
    console.log('\n2️⃣ Unlocking Vehicle VH001...');
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicleId: 'VH001' },
      {
        $set: {
          engineStatus: 'UNLOCKED',
          isLocked: false,
          lockReason: null,
          lastLockTime: null
        }
      },
      { new: true, upsert: true }
    );
    
    if (vehicle) {
      console.log('   ✅ Vehicle VH001 unlocked successfully');
      console.log(`   🚗 Model: ${vehicle.model}`);
      console.log(`   🔓 Engine: ${vehicle.engineStatus}`);
      console.log(`   🟢 Locked: ${vehicle.isLocked}`);
    } else {
      console.log('   ❌ Vehicle VH001 not found');
    }
    
    // 3. Clear recent failed alcohol tests
    console.log('\n3️⃣ Clearing recent failed tests...');
    const deletedTests = await AlcoholTest.deleteMany({
      driverId: 'DR001',
      result: 'FAIL',
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });
    console.log(`   ✅ Deleted ${deletedTests.deletedCount} failed test records`);
    
    // 4. Clear critical alerts (with proper enum values)
    console.log('\n4️⃣ Clearing critical alerts...');
    const deletedAlerts = await Alert.deleteMany({
      $or: [
        { type: 'DRIVER_FIRED' },
        { type: 'ENGINE_LOCKED' },
        { type: 'ALCOHOL_DETECTED' }
      ],
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    console.log(`   ✅ Deleted ${deletedAlerts.deletedCount} critical alert records`);
    
    // 5. Add admin reset log (with proper schema)
    console.log('\n5️⃣ Creating admin reset log...');
    try {
      const resetAlert = new Alert({
        type: 'SYSTEM_MAINTENANCE',
        severity: 'LOW',
        message: 'Admin performed emergency unlock and reset of driver DR001 and vehicle VH001',
        driver: driver._id,
        vehicle: vehicle._id,
        timestamp: new Date(),
        isResolved: true
      });
      await resetAlert.save();
      console.log('   ✅ Admin reset logged');
    } catch (alertError) {
      console.log('   ⚠️ Could not create alert log (non-critical):', alertError.message);
    }
    
    console.log('\n🎉 ADMIN UNLOCK COMPLETE!');
    console.log('=========================');
    console.log('✅ Driver DR001: SAFE and ACTIVE');
    console.log('✅ Vehicle VH001: UNLOCKED');
    console.log('✅ Failed tests: CLEARED');
    console.log('✅ Critical alerts: CLEARED');
    console.log('✅ System ready for new ESP32 data');
    
    console.log('\n📋 NEXT STEPS:');
    console.log('1. ESP32 can now send data normally');
    console.log('2. Dashboard will show SAFE status');
    console.log('3. Engine will remain unlocked until next high reading');
    console.log('4. Monitor dashboard for new ESP32 data');
    
    console.log('\n🌐 Access your dashboards:');
    console.log('   Main Dashboard: http://localhost:3000/modern-dashboard.html');
    console.log('   ESP32 Live View: http://localhost:3000/esp32-live.html');
    console.log('   Admin Control Panel: http://localhost:3000/admin-control-panel.html');
    
  } catch (error) {
    console.error('❌ Error during admin unlock:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the admin unlock
adminUnlockAndReset();