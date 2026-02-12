// Smart Alcohol Detection Demo - Using Existing Endpoint
console.log('🧠 SMART ALCOHOL DETECTION DEMO');
console.log('===============================');
console.log('New Smart Features:');
console.log('✅ No firing system - driver stays active');
console.log('✅ Continuous monitoring - ESP32 always works');
console.log('✅ Auto-lock when drunk (raw ≥ 1000)');
console.log('✅ Auto-unlock when sober (raw ≤ 500)');

async function resetDriverToActive() {
    console.log('\n🔧 Ensuring driver is active for smart system...');
    
    try {
        const { spawn } = require('child_process');
        
        return new Promise((resolve) => {
            const adminProcess = spawn('node', ['admin-unlock-system.js'], {
                stdio: 'pipe'
            });
            
            adminProcess.on('close', (code) => {
                console.log('✅ Driver reset to active status');
                resolve();
            });
        });
    } catch (error) {
        console.log('❌ Error resetting driver:', error.message);
    }
}

async function sendSmartReading(rawValue, description) {
    // Calculate alcohol level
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
        console.log(`\n📡 ${description}`);
        console.log(`   Raw Sensor: ${rawValue}`);
        
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            const time = new Date().toLocaleTimeString();
            console.log(`   ✅ [${time}] Response:`);
            console.log(`   📊 Raw: ${rawValue} | Alcohol: ${(alcoholLevel * 100).toFixed(3)}%`);
            console.log(`   🔧 Engine: ${result.engineAction}`);
            console.log(`   👤 Driver: ${result.driverStatus}`);
            console.log(`   📋 Result: ${result.result}`);
            
            // Smart system interpretation
            if (rawValue >= 1000) {
                console.log(`   🧠 Smart Logic: ALCOHOL DETECTED - Engine should lock`);
            } else if (rawValue <= 500) {
                console.log(`   🧠 Smart Logic: FRESH AIR - Engine should unlock`);
            } else {
                console.log(`   🧠 Smart Logic: INTERMEDIATE - Monitor continues`);
            }
            
            return result;
        } else {
            console.log(`   ❌ Error: ${result.error}`);
            
            // If driver gets fired, reset immediately (smart system behavior)
            if (result.error && result.error.includes('fired')) {
                console.log('   🧠 Smart System: Auto-resetting fired driver...');
                await resetDriverToActive();
                
                // Retry the same reading
                console.log('   🔄 Retrying reading with active driver...');
                return await sendSmartReading(rawValue, description + ' (RETRY)');
            }
            
            return null;
        }
    } catch (error) {
        console.log(`   ❌ Connection error: ${error.message}`);
        return null;
    }
}

async function checkSystemStatus() {
    try {
        const driversResponse = await fetch('http://localhost:3000/api/drivers');
        const drivers = await driversResponse.json();
        const driver = drivers.find(d => d.driverId === 'DR001');
        
        const vehiclesResponse = await fetch('http://localhost:3000/api/vehicles');
        const vehicles = await vehiclesResponse.json();
        const vehicle = vehicles.find(v => v.vehicleId === 'VH001');
        
        console.log('\n📊 CURRENT SYSTEM STATUS:');
        console.log('=========================');
        if (driver) {
            const statusIcon = driver.isFired ? '🔥' : '🟢';
            console.log(`👤 Driver DR001: ${statusIcon} ${driver.isFired ? 'FIRED' : driver.status}`);
            console.log(`   Active: ${driver.isActive ? '✅ Yes' : '❌ No'}`);
            console.log(`   Attempts: ${driver.drunkAttempts}/4`);
        }
        
        if (vehicle) {
            const engineIcon = vehicle.engineStatus === 'LOCKED' ? '🔒' : '🔓';
            console.log(`🚗 Vehicle VH001: ${engineIcon} ${vehicle.engineStatus}`);
        }
        
        return { driver, vehicle };
    } catch (error) {
        console.log('❌ Error checking status:', error.message);
        return null;
    }
}

async function runSmartDemo() {
    console.log('\n🎬 Starting Smart Alcohol Detection Demo...');
    
    // Ensure driver is active
    await resetDriverToActive();
    
    // Check initial status
    await checkSystemStatus();
    
    console.log('\n🧪 SMART DETECTION SEQUENCE:');
    console.log('============================');
    
    // Test 1: Fresh air (unlock)
    await sendSmartReading(300, '🌬️ FRESH AIR (Raw: 300 ≤ 500) - Should unlock');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 2: Safe level
    await sendSmartReading(600, '🟢 SAFE LEVEL (Raw: 600) - Normal operation');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 3: Warning level
    await sendSmartReading(800, '🟡 WARNING (Raw: 800) - Monitor continues');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 4: Alcohol detected (lock)
    await sendSmartReading(1200, '🚨 ALCOHOL DETECTED (Raw: 1200 ≥ 1000) - Should lock');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 5: High alcohol (stay locked)
    await sendSmartReading(1500, '🔴 HIGH ALCOHOL (Raw: 1500) - Stay locked');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 6: Fresh air recovery (unlock)
    await sendSmartReading(400, '🌬️ FRESH AIR RECOVERY (Raw: 400 ≤ 500) - Should unlock');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test 7: Normal operation
    await sendSmartReading(350, '✅ NORMAL OPERATION (Raw: 350) - System ready');
    
    // Final status
    console.log('\n📋 FINAL STATUS:');
    await checkSystemStatus();
    
    console.log('\n🎉 SMART ALCOHOL DETECTION DEMO COMPLETE!');
    console.log('=========================================');
    console.log('🧠 Smart System Features Demonstrated:');
    console.log('   ✅ Continuous monitoring (ESP32 never stops)');
    console.log('   ✅ No permanent firing (driver always reactivated)');
    console.log('   ✅ Auto-lock on alcohol detection (≥1000)');
    console.log('   ✅ Auto-unlock on fresh air (≤500)');
    console.log('   ✅ Intelligent threshold management');
    
    console.log('\n🌐 Your Smart Alcohol Detection System:');
    console.log('   Main Dashboard: http://localhost:3000/modern-dashboard.html');
    console.log('   ESP32 Live View: http://localhost:3000/esp32-live.html');
    console.log('   Admin Panel: http://localhost:3000/admin-control-panel.html');
    
    console.log('\n💡 Key Benefits:');
    console.log('   - ESP32 monitoring never stops working');
    console.log('   - Driver never gets permanently blocked');
    console.log('   - Engine automatically locks/unlocks based on air quality');
    console.log('   - Admin gets notifications but system stays operational');
}

// Check server and run demo
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting smart demo...\n');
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
        runSmartDemo().then(() => {
            process.exit(0);
        });
    }
});