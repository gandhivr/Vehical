// Simulate Live ESP32 Data for Dashboard Testing
const http = require('http');

console.log('🔄 ESP32 Live Data Simulator');
console.log('============================');
console.log('This will send ESP32 data every 3 seconds to test the dashboard');
console.log('Press Ctrl+C to stop\n');

let testCount = 0;
let isHighAlcohol = false;

async function sendESP32Data() {
    testCount++;
    
    // Alternate between safe and high alcohol readings for testing
    const rawValue = isHighAlcohol ? 
        Math.floor(Math.random() * 500) + 1000 :  // 1000-1500 (high)
        Math.floor(Math.random() * 600) + 200;    // 200-800 (safe)
    
    // Calculate alcohol level based on raw value (simple simulation)
    const voltage = (rawValue / 4095.0) * 3.3;
    const alcoholLevel = Math.max(0, (voltage - 0.3) * 0.6);
    
    const testData = {
        vehicleId: 'VH001',
        driverId: 'DR001',
        alcoholLevel: alcoholLevel,
        rawSensorValue: rawValue,
        heartRate: Math.floor(Math.random() * 20) + 70,  // 70-90 bpm
        temperature: (Math.random() * 2 + 36).toFixed(1), // 36-38°C
        timestamp: Date.now()
    };

    try {
        const response = await fetch('http://localhost:3000/api/sensors/data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        
        if (response.ok) {
            const status = result.result === 'FAIL' ? '🔴 LOCKED' : '🟢 SAFE';
            const time = new Date().toLocaleTimeString();
            
            console.log(`[${time}] Test #${testCount} - ${status}`);
            console.log(`   Raw: ${rawValue} | Alcohol: ${(alcoholLevel * 100).toFixed(3)}% | Engine: ${result.engineAction}`);
            
            // Switch between safe and high readings every 5 tests
            if (testCount % 5 === 0) {
                isHighAlcohol = !isHighAlcohol;
                console.log(`   🔄 Switching to ${isHighAlcohol ? 'HIGH' : 'SAFE'} alcohol readings`);
            }
        } else {
            console.log(`❌ Error: ${result.error}`);
        }
    } catch (error) {
        console.log(`❌ Connection error: ${error.message}`);
    }
}

// Check if server is running first
async function checkServer() {
    try {
        const response = await fetch('http://localhost:3000/api/drivers');
        if (response.ok) {
            console.log('✅ Server is running - starting simulation...\n');
            return true;
        }
    } catch (error) {
        console.log('❌ Server is not running. Please start the server first.');
        console.log('   Run: node server.js');
        return false;
    }
}

// Main simulation loop
async function startSimulation() {
    const serverRunning = await checkServer();
    if (!serverRunning) return;
    
    console.log('📊 Dashboard URLs:');
    console.log('   Main: http://localhost:3000/modern-dashboard.html');
    console.log('   ESP32 Live: http://localhost:3000/esp32-live.html\n');
    
    // Send initial data
    await sendESP32Data();
    
    // Continue sending data every 3 seconds
    const interval = setInterval(async () => {
        await sendESP32Data();
    }, 3000);
    
    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
        console.log('\n\n🛑 Stopping ESP32 simulation...');
        clearInterval(interval);
        console.log('✅ Simulation stopped. Dashboard will show last received data.');
        process.exit(0);
    });
}

startSimulation().catch(console.error);