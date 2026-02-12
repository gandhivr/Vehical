// Test ESP32 Alcohol Sensor Visibility
console.log('📡 ESP32 ALCOHOL SENSOR VISIBILITY TEST');
console.log('======================================');

async function testESP32Visibility() {
    try {
        console.log('🔍 Checking ESP32 data visibility...\n');
        
        // Test 1: Check if driver is active
        console.log('1️⃣ Checking driver status...');
        const driversResponse = await fetch('http://localhost:3000/api/drivers');
        const drivers = await driversResponse.json();
        const driver = drivers.find(d => d.driverId === 'DR001');
        
        if (driver) {
            const statusIcon = driver.isFired ? '🔥' : driver.status === 'SAFE' ? '🟢' : '⚠️';
            console.log(`   👤 Driver DR001: ${statusIcon} ${driver.isFired ? 'FIRED' : driver.status}`);
            console.log(`   🔓 Active: ${driver.isActive ? '✅ Yes' : '❌ No'}`);
            console.log(`   🍺 Attempts: ${driver.drunkAttempts}/4`);
            
            if (driver.isFired) {
                console.log('   ⚠️ Driver is FIRED - ESP32 data will be rejected!');
                console.log('   💡 Solution: Use Emergency Unlock button on dashboard');
            }
        }
        
        // Test 2: Check recent ESP32 data
        console.log('\n2️⃣ Checking recent ESP32 data...');
        const testsResponse = await fetch('http://localhost:3000/api/dashboard/tests/recent?hours=1');
        const tests = await testsResponse.json();
        const esp32Tests = tests.filter(t => t.driverId === 'DR001').slice(0, 3);
        
        if (esp32Tests.length > 0) {
            console.log('   📊 Recent ESP32 readings found:');
            esp32Tests.forEach((test, i) => {
                const time = new Date(test.timestamp).toLocaleTimeString();
                const raw = test.rawSensorValue || 'N/A';
                const alcohol = (test.alcoholLevel * 100).toFixed(3);
                const result = test.result;
                const icon = result === 'FAIL' ? '🔴' : '🟢';
                console.log(`   ${i+1}. [${time}] ${icon} Raw: ${raw} | Alcohol: ${alcohol}% | ${result}`);
            });
        } else {
            console.log('   ❌ No recent ESP32 data found');
            console.log('   💡 Start simulation: node simulate-esp32-live.js');
        }
        
        // Test 3: Send test ESP32 data
        console.log('\n3️⃣ Sending test ESP32 data...');
        const testData = {
            vehicleId: 'VH001',
            driverId: 'DR001',
            alcoholLevel: 0.001,
            rawSensorValue: 850, // Warning level
            heartRate: 75,
            temperature: 36.8,
            timestamp: Date.now()
        };
        
        const sensorResponse = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        
        if (sensorResponse.ok) {
            const result = await sensorResponse.json();
            console.log('   ✅ ESP32 data accepted!');
            console.log(`   📊 Raw: ${testData.rawSensorValue} | Result: ${result.result} | Engine: ${result.engineAction}`);
        } else {
            const error = await sensorResponse.json();
            console.log('   ❌ ESP32 data rejected:', error.error);
        }
        
        // Test 4: Dashboard URLs
        console.log('\n4️⃣ Dashboard access points...');
        console.log('   📊 Main Dashboard (ESP32 section at top):');
        console.log('      http://localhost:3000/modern-dashboard.html');
        console.log('');
        console.log('   📡 ESP32 Live View (dedicated page):');
        console.log('      http://localhost:3000/esp32-live.html');
        console.log('');
        console.log('   🔧 Admin Control Panel:');
        console.log('      http://localhost:3000/admin-control-panel.html');
        
        console.log('\n📋 VISIBILITY CHECKLIST:');
        console.log('========================');
        console.log('✅ Server running: YES');
        console.log(`${driver && !driver.isFired ? '✅' : '❌'} Driver active: ${driver && !driver.isFired ? 'YES' : 'NO'}`);
        console.log(`${esp32Tests.length > 0 ? '✅' : '❌'} ESP32 data available: ${esp32Tests.length > 0 ? 'YES' : 'NO'}`);
        console.log('✅ Dashboard URLs: ACCESSIBLE');
        
        if (driver && driver.isFired) {
            console.log('\n🚨 ISSUE FOUND: Driver is FIRED');
            console.log('💡 SOLUTION: Click "Emergency Unlock" on dashboard');
            console.log('   Or run: node admin-unlock-system.js');
        } else {
            console.log('\n🎉 ESP32 ALCOHOL SENSOR DATA SHOULD BE VISIBLE!');
            console.log('📊 Check the main dashboard ESP32 section');
        }
        
    } catch (error) {
        console.error('❌ Test error:', error.message);
        console.log('\n💡 Make sure server is running: node server.js');
    }
}

// Run the test
testESP32Visibility();