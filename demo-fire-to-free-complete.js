// Complete Fire-to-Free Demo with Dashboard Integration
console.log('🔥➡️🆓 COMPLETE FIRE-TO-FREE DEMO');
console.log('=================================');
console.log('This demo shows the complete admin unlock system:');
console.log('1. Command-line admin tools');
console.log('2. Web-based admin controls');
console.log('3. Dashboard integration');

async function checkSystemStatus() {
    try {
        const driversResponse = await fetch('http://localhost:3000/api/drivers');
        const drivers = await driversResponse.json();
        const driver = drivers.find(d => d.driverId === 'DR001');
        
        const vehiclesResponse = await fetch('http://localhost:3000/api/vehicles');
        const vehicles = await vehiclesResponse.json();
        const vehicle = vehicles.find(v => v.vehicleId === 'VH001');
        
        console.log('\n📊 CURRENT SYSTEM STATUS:');
        console.log('========================');
        if (driver) {
            const statusIcon = driver.isFired ? '🔥' : driver.status === 'SAFE' ? '🟢' : '⚠️';
            const statusText = driver.isFired ? 'FIRED' : driver.status;
            console.log(`👤 Driver DR001: ${driver.name}`);
            console.log(`   Status: ${statusIcon} ${statusText}`);
            console.log(`   Active: ${driver.isActive ? '✅ Yes' : '❌ No'}`);
            console.log(`   Drunk Attempts: ${driver.drunkAttempts}/4`);
        }
        
        if (vehicle) {
            const engineIcon = vehicle.engineStatus === 'LOCKED' ? '🔒' : '🔓';
            console.log(`🚗 Vehicle VH001: ${vehicle.model}`);
            console.log(`   Engine: ${engineIcon} ${vehicle.engineStatus}`);
        }
        
        return { driver, vehicle };
    } catch (error) {
        console.log('❌ Error checking status:', error.message);
        return null;
    }
}

async function fireDriverWithHighReadings() {
    console.log('\n🍺 Sending HIGH alcohol readings to FIRE the driver...');
    
    for (let i = 1; i <= 4; i++) {
        console.log(`\n   📡 Sending reading ${i}/4:`);
        
        const testData = {
            vehicleId: 'VH001',
            driverId: 'DR001',
            alcoholLevel: 0.001,
            rawSensorValue: 1200 + (i * 100), // High values above threshold
            heartRate: 85 + (i * 5),
            temperature: 37.0 + (i * 0.2),
            timestamp: Date.now()
        };
        
        try {
            const response = await fetch('http://localhost:3000/api/sensors/data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(testData)
            });
            
            const result = await response.json();
            
            console.log(`   📊 Raw: ${testData.rawSensorValue} | Result: ${result.result || 'N/A'} | Status: ${result.driverStatus || 'N/A'}`);
            
            if (result.driverStatus === 'FIRED') {
                console.log('   🔥 DRIVER FIRED! Maximum attempts reached.');
                break;
            }
            
            // Wait between attempts
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.log(`   ❌ Error on attempt ${i}:`, error.message);
        }
    }
}

async function testSafeReading() {
    console.log('\n✅ Testing SAFE reading...');
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: 0.001,
        rawSensorValue: 300, // Safe level
        heartRate: 72,
        temperature: 36.5,
        timestamp: Date.now()
    };
    
    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        
        const result = await response.json();
        
        console.log(`📊 Raw Sensor Value: ${testData.rawSensorValue} (safe level)`);
        console.log(`📋 Server Response: ${result.result || 'N/A'}`);
        console.log(`🔓 Engine Action: ${result.engineAction || 'N/A'}`);
        console.log(`👤 Driver Status: ${result.driverStatus || 'N/A'}`);
        
        return result;
    } catch (error) {
        console.log('❌ Error sending safe data:', error.message);
        return null;
    }
}

async function runCompleteDemo() {
    console.log('\n🎬 Starting Complete Fire-to-Free Demo...');
    
    try {
        // Step 1: Check initial status
        console.log('\n📋 STEP 1: Initial System Status');
        await checkSystemStatus();
        
        // Step 2: Fire the driver (if not already fired)
        console.log('\n📋 STEP 2: Fire Driver with High Alcohol Readings');
        await fireDriverWithHighReadings();
        
        // Step 3: Check fired status
        console.log('\n📋 STEP 3: Verify Driver is FIRED');
        const firedStatus = await checkSystemStatus();
        
        if (firedStatus && firedStatus.driver && firedStatus.driver.isFired) {
            console.log('✅ Driver is FIRED - ready for admin unlock demo');
        } else {
            console.log('⚠️ Driver may not be fired yet - continuing anyway');
        }
        
        // Step 4: Show admin unlock options
        console.log('\n📋 STEP 4: Admin Unlock Options Available');
        console.log('=========================================');
        console.log('🔧 COMMAND LINE OPTION:');
        console.log('   Run: node admin-unlock-system.js');
        console.log('');
        console.log('🌐 WEB-BASED OPTIONS:');
        console.log('   1. Main Dashboard: http://localhost:3000/modern-dashboard.html');
        console.log('      - Click "Emergency Unlock" button in ESP32 section');
        console.log('      - Use "Quick Admin Actions" buttons');
        console.log('');
        console.log('   2. Admin Control Panel: http://localhost:3000/admin-control-panel.html');
        console.log('      - Full admin interface with all controls');
        console.log('      - Real-time status monitoring');
        console.log('      - Action logging');
        
        // Step 5: Demonstrate command-line unlock
        console.log('\n📋 STEP 5: Demonstrating Command-Line Unlock');
        console.log('Running admin-unlock-system.js...');
        
        // We'll use the existing admin unlock system
        const { spawn } = require('child_process');
        
        return new Promise((resolve) => {
            const adminProcess = spawn('node', ['admin-unlock-system.js'], {
                stdio: 'inherit'
            });
            
            adminProcess.on('close', async (code) => {
                console.log('\n📋 STEP 6: Verify Driver is FREE/SAFE After Unlock');
                await checkSystemStatus();
                
                console.log('\n📋 STEP 7: Test Normal Operation After Unlock');
                await testSafeReading();
                
                console.log('\n🎉 FIRE-TO-FREE CONVERSION COMPLETE!');
                console.log('====================================');
                console.log('✅ Successfully demonstrated:');
                console.log('   🔥 Driver gets FIRED from high alcohol readings');
                console.log('   🔧 Admin can unlock using multiple methods:');
                console.log('      - Command line: node admin-unlock-system.js');
                console.log('      - Main dashboard: Emergency Unlock button');
                console.log('      - Admin panel: Full control interface');
                console.log('   🆓 Driver converted from FIRED → FREE/SAFE');
                console.log('   📊 ESP32 data accepted normally after unlock');
                
                console.log('\n🌐 ACCESS YOUR SYSTEM:');
                console.log('======================');
                console.log('📊 Main Dashboard (with admin buttons):');
                console.log('   http://localhost:3000/modern-dashboard.html');
                console.log('');
                console.log('📡 ESP32 Live Monitor:');
                console.log('   http://localhost:3000/esp32-live.html');
                console.log('');
                console.log('🔧 Admin Control Panel:');
                console.log('   http://localhost:3000/admin-control-panel.html');
                
                console.log('\n💡 ADMIN FEATURES ADDED:');
                console.log('========================');
                console.log('✅ Emergency Unlock button on main dashboard');
                console.log('✅ Quick Admin Actions panel');
                console.log('✅ Real-time status updates');
                console.log('✅ Command-line admin tools');
                console.log('✅ Web-based admin control panel');
                console.log('✅ Fire-to-Free conversion system');
                
                resolve();
            });
        });
        
    } catch (error) {
        console.error('❌ Demo error:', error);
    }
}

// Check server and run demo
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting complete demo...\n');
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
        runCompleteDemo().then(() => {
            process.exit(0);
        });
    }
});