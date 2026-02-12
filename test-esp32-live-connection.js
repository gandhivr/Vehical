// Test ESP32 Live Connection and Data Flow
const mongoose = require('mongoose');
require('dotenv').config();

async function testESP32Connection() {
    try {
        console.log('🔍 Testing ESP32 Live Data Connection...\n');
        
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
        console.log('✅ Connected to MongoDB\n');
        
        // Check if Driver DR001 exists
        const Driver = require('./models/Driver');
        const driver = await Driver.findOne({ driverId: 'DR001' });
        
        if (!driver) {
            console.log('❌ Driver DR001 not found in database!');
            console.log('Creating DR001...\n');
            
            const newDriver = new Driver({
                driverId: 'DR001',
                name: 'ESP32 Test Driver',
                email: 'esp32@test.com',
                phone: '1234567890',
                licenseNumber: 'ESP32001',
                status: 'SAFE',
                isActive: true,
                isFired: false,
                drunkAttempts: 0
            });
            await newDriver.save();
            console.log('✅ Created DR001\n');
        } else {
            console.log('✅ Driver DR001 exists:');
            console.log(`   Name: ${driver.name}`);
            console.log(`   Status: ${driver.status}`);
            console.log(`   Active: ${driver.isActive}`);
            console.log(`   Fired: ${driver.isFired}`);
            console.log(`   Last Test: ${driver.lastAlcoholTest || 'Never'}\n`);
        }
        
        // Check if Vehicle VH001 exists
        const Vehicle = require('./models/Vehicle');
        const vehicle = await Vehicle.findOne({ vehicleId: 'VH001' });
        
        if (!vehicle) {
            console.log('❌ Vehicle VH001 not found in database!');
            console.log('Creating VH001...\n');
            
            const newVehicle = new Vehicle({
                vehicleId: 'VH001',
                licensePlate: 'ESP32-001',
                model: 'ESP32 Test Vehicle',
                year: 2024,
                engineStatus: 'UNLOCKED',
                isLocked: false
            });
            await newVehicle.save();
            console.log('✅ Created VH001\n');
        } else {
            console.log('✅ Vehicle VH001 exists:');
            console.log(`   Model: ${vehicle.model}`);
            console.log(`   Engine Status: ${vehicle.engineStatus}`);
            console.log(`   Locked: ${vehicle.isLocked}\n`);
        }
        
        // Check recent alcohol tests
        const AlcoholTest = require('./models/AlcoholTest');
        const recentTests = await AlcoholTest.find({ driverId: 'DR001' })
            .sort({ timestamp: -1 })
            .limit(5);
        
        console.log(`📊 Recent Alcohol Tests for DR001: ${recentTests.length} found`);
        if (recentTests.length > 0) {
            console.log('\nLast 5 tests:');
            recentTests.forEach((test, index) => {
                const time = new Date(test.timestamp).toLocaleString();
                console.log(`   ${index + 1}. ${time}`);
                console.log(`      Raw: ${test.rawSensorValue || 'N/A'}`);
                console.log(`      Alcohol: ${(test.alcoholLevel * 100).toFixed(3)}%`);
                console.log(`      Result: ${test.result}`);
                console.log(`      Engine: ${test.engineAction || 'N/A'}`);
            });
        } else {
            console.log('   ⚠️ No test data found! ESP32 may not be sending data.\n');
        }
        
        // Test API endpoints
        console.log('\n🌐 Testing API Endpoints...');
        const http = require('http');
        
        // Test if server is running
        const testServer = () => {
            return new Promise((resolve) => {
                const req = http.get('http://localhost:3000/api/drivers', (res) => {
                    console.log(`✅ Server is running (Status: ${res.statusCode})`);
                    resolve(true);
                });
                req.on('error', () => {
                    console.log('❌ Server is NOT running on port 3000!');
                    console.log('   Please start server with: node server.js');
                    resolve(false);
                });
                req.setTimeout(2000, () => {
                    req.destroy();
                    console.log('❌ Server timeout - not responding');
                    resolve(false);
                });
            });
        };
        
        await testServer();
        
        // Check ESP32 connection requirements
        console.log('\n📡 ESP32 Connection Checklist:');
        console.log('   1. ✅ Database has DR001 driver');
        console.log('   2. ✅ Database has VH001 vehicle');
        console.log('   3. Check ESP32 Serial Monitor for:');
        console.log('      - WiFi connection status');
        console.log('      - Server URL: http://10.27.132.121:3000');
        console.log('      - POST requests to /api/smart-sensors/smart-data');
        console.log('      - HTTP response codes (should be 200)');
        console.log('\n💡 Troubleshooting:');
        console.log('   - Make sure ESP32 is connected to "Vraj\'s M35" WiFi');
        console.log('   - Check if server IP is correct: 10.27.132.121');
        console.log('   - Verify port 3000 is not blocked by firewall');
        console.log('   - Check ESP32 Serial Monitor for error messages');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n✅ Test complete');
    }
}

testESP32Connection();
