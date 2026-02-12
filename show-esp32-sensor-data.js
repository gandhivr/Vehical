// Show ESP32 Alcohol Sensor Data - Controlled Demo
console.log('📡 ESP32 ALCOHOL SENSOR DATA DEMO');
console.log('=================================');
console.log('This will send SAFE ESP32 readings so you can see the alcohol sensor data on dashboard');

let testCount = 0;

async function sendSafeESP32Reading() {
    testCount++;
    
    // Send SAFE readings (below threshold)
    const rawValue = Math.floor(Math.random() * 400) + 200; // 200-600 (safe range)
    
    // Calculate alcohol level based on raw value
    const voltage = (rawValue / 4095.0) * 3.3;
    const alcoholLevel = Math.max(0, (voltage - 0.3) * 0.6);
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: alcoholLevel,
        rawSensorValue: rawValue,
        heartRate: Math.floor(Math.random() * 15) + 70,  // 70-85 bpm
        temperature: (Math.random() * 1.5 + 36).toFixed(1), // 36-37.5°C
        timestamp: Date.now()
    };

    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            const time = new Date().toLocaleTimeString();
            console.log(`[${time}] Test #${testCount} - ✅ SAFE ESP32 Reading`);
            console.log(`   📊 Raw Sensor: ${rawValue} (safe level < 1000)`);
            console.log(`   🍺 Alcohol: ${(alcoholLevel * 100).toFixed(3)}% BAC`);
            console.log(`   🔓 Engine: ${result.engineAction}`);
            console.log(`   👤 Driver: ${result.driverStatus}`);
            console.log('   ─────────────────────────────────────');
        } else {
            console.log(`❌ Error: ${result.error}`);
            console.log('💡 Driver may be fired - run: node admin-unlock-system.js');
        }
    } catch (error) {
        console.log(`❌ Connection error: ${error.message}`);
    }
}

async function showWhereToSeeData() {
    console.log('\n📍 WHERE TO SEE ESP32 ALCOHOL SENSOR DATA:');
    console.log('==========================================');
    
    console.log('🌐 1. MAIN DASHBOARD (Primary Location):');
    console.log('   URL: http://localhost:3000/modern-dashboard.html');
    console.log('   Look for: "ESP32 Alcohol Monitor - Live Data" section');
    console.log('   Shows: Raw sensor value, alcohol %, engine status, last update');
    console.log('');
    
    console.log('📡 2. ESP32 LIVE VIEW (Dedicated Page):');
    console.log('   URL: http://localhost:3000/esp32-live.html');
    console.log('   Shows: Large displays, live stream, recent history');
    console.log('   Updates: Every 3 seconds automatically');
    console.log('');
    
    console.log('🔧 3. ADMIN CONTROL PANEL:');
    console.log('   URL: http://localhost:3000/admin-control-panel.html');
    console.log('   Shows: System status, admin controls, real-time data');
    console.log('');
    
    console.log('📊 4. FLEET STATUS TABLE (on main dashboard):');
    console.log('   Look for: DR001 row showing alcohol levels and raw values');
    console.log('');
}

async function checkCurrentStatus() {
    try {
        const driversResponse = await fetch('http://localhost:3000/api/drivers');
        const drivers = await driversResponse.json();
        const driver = drivers.find(d => d.driverId === 'DR001');
        
        console.log('\n📊 CURRENT SYSTEM STATUS:');
        console.log('=========================');
        if (driver) {
            const statusIcon = driver.isFired ? '🔥' : '🟢';
            const statusText = driver.isFired ? 'FIRED' : driver.status;
            console.log(`👤 Driver DR001: ${statusIcon} ${statusText}`);
            console.log(`🔓 Active: ${driver.isActive ? '✅ Yes' : '❌ No'}`);
            console.log(`🍺 Attempts: ${driver.drunkAttempts}/4`);
            
            if (driver.isFired) {
                console.log('⚠️ Driver is FIRED - ESP32 data will be rejected!');
                console.log('💡 Click "Emergency Unlock" on dashboard to fix this');
                return false;
            } else {
                console.log('✅ Driver is SAFE - ESP32 data will be accepted');
                return true;
            }
        }
    } catch (error) {
        console.log('❌ Error checking status:', error.message);
        return false;
    }
}

async function runDemo() {
    console.log('\n🎬 Starting ESP32 Alcohol Sensor Data Demo...');
    
    // Check if driver is ready
    const driverReady = await checkCurrentStatus();
    
    if (!driverReady) {
        console.log('\n🔧 Fixing driver status...');
        console.log('Run: node admin-unlock-system.js');
        return;
    }
    
    // Show where to see data
    await showWhereToSeeData();
    
    console.log('🚀 SENDING SAFE ESP32 READINGS...');
    console.log('==================================');
    console.log('Watch the dashboards update with this data!\n');
    
    // Send initial reading
    await sendSafeESP32Reading();
    
    // Continue sending readings every 5 seconds
    const interval = setInterval(async () => {
        await sendSafeESP32Reading();
        
        if (testCount >= 10) {
            clearInterval(interval);
            console.log('\n🎉 ESP32 ALCOHOL SENSOR DATA DEMO COMPLETE!');
            console.log('===========================================');
            console.log('✅ Sent 10 safe ESP32 readings');
            console.log('📊 Data should be visible on all dashboards');
            console.log('🔄 Data updates every time a new reading is sent');
            
            console.log('\n🌐 OPEN THESE URLS TO SEE THE DATA:');
            console.log('===================================');
            console.log('📊 Main Dashboard: http://localhost:3000/modern-dashboard.html');
            console.log('📡 ESP32 Live View: http://localhost:3000/esp32-live.html');
            console.log('🔧 Admin Panel: http://localhost:3000/admin-control-panel.html');
            
            console.log('\n💡 The ESP32 alcohol sensor data is now visible!');
            process.exit(0);
        }
    }, 5000);
    
    // Handle Ctrl+C
    process.on('SIGINT', () => {
        console.log('\n\n🛑 Demo stopped by user');
        clearInterval(interval);
        console.log('📊 ESP32 data should still be visible on dashboards');
        process.exit(0);
    });
}

// Check server and run demo
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting ESP32 demo...\n');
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
        runDemo();
    }
});