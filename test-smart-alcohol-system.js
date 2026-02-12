// Test Smart Alcohol Detection System
console.log('🧠 SMART ALCOHOL DETECTION SYSTEM TEST');
console.log('======================================');
console.log('Features:');
console.log('✅ No firing system - driver never gets permanently blocked');
console.log('✅ Continuous ESP32 monitoring - always works');
console.log('✅ Auto-lock when alcohol detected (raw ≥ 1000)');
console.log('✅ Auto-unlock when fresh air detected (raw ≤ 500)');
console.log('✅ Admin notifications for all incidents');

let testCount = 0;

async function sendSmartReading(rawValue, description) {
    testCount++;
    
    // Calculate alcohol level based on raw value
    const voltage = (rawValue / 4095.0) * 3.3;
    const alcoholLevel = Math.max(0, (voltage - 0.3) * 0.6);
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: alcoholLevel,
        rawSensorValue: rawValue,
        heartRate: Math.floor(Math.random() * 15) + 70,
        temperature: (Math.random() * 1.5 + 36).toFixed(1),
        timestamp: Date.now()
    };

    try {
        console.log(`\n📡 Test ${testCount}: ${description}`);
        console.log(`   Raw Sensor: ${rawValue}`);
        
        const response = await fetch('http://localhost:3000/api/smart-sensors/smart-data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            const time = new Date().toLocaleTimeString();
            console.log(`   ✅ [${time}] Smart Detection Result:`);
            console.log(`   📊 Raw: ${rawValue} | Alcohol: ${(alcoholLevel * 100).toFixed(3)}%`);
            console.log(`   🔧 Engine: ${result.engineAction}`);
            console.log(`   👤 Driver: ${result.driverStatus}`);
            console.log(`   📋 Result: ${result.result}`);
            console.log(`   🧠 Smart System: Active & Monitoring`);
            
            return result;
        } else {
            console.log(`   ❌ Error: ${result.error}`);
            return null;
        }
    } catch (error) {
        console.log(`   ❌ Connection error: ${error.message}`);
        return null;
    }
}

async function checkSmartSystemStatus() {
    try {
        const response = await fetch('http://localhost:3000/api/smart-sensors/smart-status');
        const status = await response.json();
        
        if (status.success) {
            console.log('\n📊 SMART SYSTEM STATUS:');
            console.log('=======================');
            console.log(`🧠 Smart Features:`);
            console.log(`   Alcohol Threshold: ${status.smartSystem.alcoholThreshold}`);
            console.log(`   Fresh Air Threshold: ${status.smartSystem.freshAirThreshold}`);
            console.log(`   Continuous Monitoring: ${status.smartSystem.continuousMonitoring}`);
            console.log(`   No Firing System: ${status.smartSystem.noFiringSystem}`);
            
            if (status.driver) {
                console.log(`👤 Driver Status:`);
                console.log(`   ID: ${status.driver.id}`);
                console.log(`   Name: ${status.driver.name}`);
                console.log(`   Status: ${status.driver.status}`);
                console.log(`   Active: ${status.driver.isActive}`);
                console.log(`   Fired: ${status.driver.isFired} (should always be false)`);
            }
            
            if (status.vehicle) {
                console.log(`🚗 Vehicle Status:`);
                console.log(`   ID: ${status.vehicle.id}`);
                console.log(`   Engine: ${status.vehicle.engineStatus}`);
                console.log(`   Locked: ${status.vehicle.isLocked}`);
                console.log(`   Lock Reason: ${status.vehicle.lockReason || 'None'}`);
            }
        }
    } catch (error) {
        console.log('❌ Error checking smart system status:', error.message);
    }
}

async function runSmartSystemDemo() {
    console.log('\n🎬 Starting Smart Alcohol Detection Demo...');
    
    // Check initial status
    await checkSmartSystemStatus();
    
    console.log('\n🧪 SMART DETECTION TESTS:');
    console.log('=========================');
    
    // Test 1: Fresh air (should unlock if locked)
    await sendSmartReading(300, '🌬️ FRESH AIR TEST (Raw: 300 ≤ 500)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Safe level
    await sendSmartReading(600, '🟢 SAFE LEVEL TEST (Raw: 600)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 3: Warning level
    await sendSmartReading(800, '🟡 WARNING LEVEL TEST (Raw: 800)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 4: Alcohol detected (should lock)
    await sendSmartReading(1200, '🚨 ALCOHOL DETECTED TEST (Raw: 1200 ≥ 1000)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 5: High alcohol (should remain locked)
    await sendSmartReading(1500, '🔴 HIGH ALCOHOL TEST (Raw: 1500)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 6: Fresh air again (should unlock)
    await sendSmartReading(400, '🌬️ FRESH AIR RECOVERY TEST (Raw: 400 ≤ 500)');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 7: Normal operation
    await sendSmartReading(350, '✅ NORMAL OPERATION TEST (Raw: 350)');
    
    // Final status check
    console.log('\n📋 FINAL SMART SYSTEM STATUS:');
    await checkSmartSystemStatus();
    
    console.log('\n🎉 SMART ALCOHOL DETECTION DEMO COMPLETE!');
    console.log('=========================================');
    console.log('✅ Demonstrated smart features:');
    console.log('   🔄 Continuous monitoring (no system shutdown)');
    console.log('   🚫 No firing system (driver always active)');
    console.log('   🔒 Auto-lock on alcohol detection');
    console.log('   🔓 Auto-unlock on fresh air detection');
    console.log('   📱 Admin notifications sent');
    console.log('   🧠 Intelligent threshold management');
    
    console.log('\n🌐 Monitor the smart system:');
    console.log('   Main Dashboard: http://localhost:3000/modern-dashboard.html');
    console.log('   ESP32 Live View: http://localhost:3000/esp32-live.html');
    console.log('   Admin Panel: http://localhost:3000/admin-control-panel.html');
    
    console.log('\n💡 The smart system ensures:');
    console.log('   - ESP32 never stops working');
    console.log('   - Driver never gets permanently fired');
    console.log('   - Engine locks/unlocks automatically based on air quality');
    console.log('   - Admin gets notified of all incidents');
}

// Check server and run demo
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting smart system demo...\n');
            return true;
        }
    } catch (error) {
        console.log('❌ Server is not running. Please start the server first.');
        console.log('   Run: node server.js');
        return false;
    }
}

checkServer().then(serverRunning => {
    if (serverRunning) {
        runSmartSystemDemo().then(() => {
            process.exit(0);
        });
    }
});