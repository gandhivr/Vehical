// Fire-to-Free Conversion Demo
console.log('🔥➡️🆓 FIRE-TO-FREE CONVERSION DEMO');
console.log('===================================');
console.log('This demo will show how admin can convert a FIRED driver back to FREE/SAFE status');

let testStep = 0;

async function waitForUser(message) {
    console.log(`\n⏸️  ${message}`);
    console.log('   Press Enter to continue...');
    
    return new Promise((resolve) => {
        process.stdin.once('data', () => {
            resolve();
        });
    });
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
        console.log('========================');
        if (driver) {
            console.log(`👤 Driver DR001: ${driver.name}`);
            console.log(`   Status: ${driver.isFired ? '🔥 FIRED' : '🟢 ' + driver.status}`);
            console.log(`   Active: ${driver.isActive ? '✅ Yes' : '❌ No'}`);
            console.log(`   Drunk Attempts: ${driver.drunkAttempts}/4`);
        }
        
        if (vehicle) {
            console.log(`🚗 Vehicle VH001: ${vehicle.model}`);
            console.log(`   Engine: ${vehicle.engineStatus === 'LOCKED' ? '🔒 LOCKED' : '🔓 UNLOCKED'}`);
        }
        
        return { driver, vehicle };
    } catch (error) {
        console.log('❌ Error checking status:', error.message);
        return null;
    }
}

async function sendHighAlcoholReading() {
    console.log('\n🍺 Sending HIGH alcohol reading to trigger engine lock...');
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: 0.001,
        rawSensorValue: 1500, // Very high - above threshold
        heartRate: 95,
        temperature: 37.5,
        timestamp: Date.now()
    };
    
    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        
        const result = await response.json();
        
        console.log(`📊 Raw Sensor Value: ${testData.rawSensorValue} (threshold: 1000)`);
        console.log(`📋 Server Response: ${result.result}`);
        console.log(`🔒 Engine Action: ${result.engineAction}`);
        console.log(`👤 Driver Status: ${result.driverStatus}`);
        
        return result;
    } catch (error) {
        console.log('❌ Error sending data:', error.message);
        return null;
    }
}

async function fireDriver() {
    console.log('\n🔥 Sending multiple high readings to FIRE the driver...');
    
    for (let i = 1; i <= 4; i++) {
        console.log(`\n   Attempt ${i}/4:`);
        
        const testData = {
            vehicleId: 'VH001',
            driverId: 'DR001',
            alcoholLevel: 0.001,
            rawSensorValue: 1200 + (i * 100), // Increasing values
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
            
            console.log(`   📊 Raw: ${testData.rawSensorValue} | Result: ${result.result} | Status: ${result.driverStatus}`);
            
            if (result.driverStatus === 'FIRED') {
                console.log('   🔥 DRIVER FIRED! Maximum attempts reached.');
                break;
            }
            
            // Wait a bit between attempts
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.log(`   ❌ Error on attempt ${i}:`, error.message);
        }
    }
}

async function adminUnlock() {
    console.log('\n🔧 ADMIN EMERGENCY UNLOCK - Converting FIRED to FREE...');
    
    try {
        const response = await fetch('http://localhost:3000/api/admin/emergency-unlock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'emergency_unlock', adminId: 'ADMIN001' })
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('✅ EMERGENCY UNLOCK SUCCESSFUL!');
            console.log('🔥➡️🆓 Driver converted from FIRED to FREE/SAFE');
            console.log(`👤 Driver Status: ${result.driver.status}`);
            console.log(`🔓 Engine Status: ${result.vehicle.engineStatus}`);
            console.log(`🍺 Drunk Attempts Reset: ${result.driver.drunkAttempts}`);
        } else {
            console.log('❌ Emergency unlock failed:', result.error);
        }
        
        return result;
    } catch (error) {
        console.log('❌ Admin unlock error:', error.message);
        return null;
    }
}

async function testSafeReading() {
    console.log('\n✅ Testing SAFE reading after unlock...');
    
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
        console.log(`📋 Server Response: ${result.result}`);
        console.log(`🔓 Engine Action: ${result.engineAction}`);
        console.log(`👤 Driver Status: ${result.driverStatus}`);
        
        return result;
    } catch (error) {
        console.log('❌ Error sending safe data:', error.message);
        return null;
    }
}

async function runDemo() {
    console.log('\n🎬 Starting Fire-to-Free Conversion Demo...');
    console.log('This demo shows the complete cycle:');
    console.log('1. Driver gets FIRED due to high alcohol readings');
    console.log('2. Admin uses Emergency Unlock to convert FIRED → FREE');
    console.log('3. System accepts new ESP32 data normally');
    
    try {
        // Step 1: Check initial status
        console.log('\n📋 STEP 1: Check Initial System Status');
        await checkSystemStatus();
        await waitForUser('Review the current system status');
        
        // Step 2: Fire the driver
        console.log('\n📋 STEP 2: Fire the Driver (Simulate Multiple High Readings)');
        await fireDriver();
        await waitForUser('Driver should now be FIRED. Check the status');
        
        // Step 3: Check fired status
        console.log('\n📋 STEP 3: Verify Driver is FIRED');
        await checkSystemStatus();
        await waitForUser('Confirm driver is FIRED and engine is LOCKED');
        
        // Step 4: Admin unlock (Fire to Free conversion)
        console.log('\n📋 STEP 4: ADMIN EMERGENCY UNLOCK (🔥➡️🆓)');
        await adminUnlock();
        await waitForUser('Admin unlock completed - driver converted to FREE');
        
        // Step 5: Check unlocked status
        console.log('\n📋 STEP 5: Verify Driver is FREE/SAFE');
        await checkSystemStatus();
        await waitForUser('Confirm driver is now SAFE and engine is UNLOCKED');
        
        // Step 6: Test normal operation
        console.log('\n📋 STEP 6: Test Normal ESP32 Operation');
        await testSafeReading();
        await waitForUser('Confirm ESP32 data is accepted normally');
        
        console.log('\n🎉 FIRE-TO-FREE CONVERSION DEMO COMPLETE!');
        console.log('=========================================');
        console.log('✅ Successfully demonstrated:');
        console.log('   🔥 Driver gets FIRED from high alcohol readings');
        console.log('   🔧 Admin Emergency Unlock converts FIRED → FREE');
        console.log('   🆓 Driver can operate normally again');
        console.log('   📊 ESP32 data is accepted after unlock');
        
        console.log('\n🌐 Access your dashboards:');
        console.log('   Main Dashboard: http://localhost:3000/modern-dashboard.html');
        console.log('   ESP32 Live View: http://localhost:3000/esp32-live.html');
        console.log('   Admin Control Panel: http://localhost:3000/admin-control-panel.html');
        
        console.log('\n💡 The Emergency Unlock button is now available on the main dashboard!');
        
    } catch (error) {
        console.error('❌ Demo error:', error);
    }
    
    process.exit(0);
}

// Check if server is running first
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting demo...\n');
            return true;
        }
    } catch (error) {
        console.log('❌ Server is not running. Please start the server first.');
        console.log('   Run: node server.js');
        return false;
    }
}

// Start the demo
checkServer().then(serverRunning => {
    if (serverRunning) {
        runDemo();
    }
});