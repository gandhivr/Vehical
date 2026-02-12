// ESP32 Connection Diagnostic Tool
const mongoose = require('mongoose');
require('dotenv').config();

async function diagnose() {
    console.log('🔍 ESP32 Connection Diagnostic Tool\n');
    console.log('=' .repeat(50));
    
    try {
        // 1. Check MongoDB connection
        console.log('\n1️⃣ Checking MongoDB connection...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
        console.log('✅ MongoDB connected successfully');
        
        // 2. Check if Driver DR001 exists
        console.log('\n2️⃣ Checking Driver DR001...');
        const Driver = require('./models/Driver');
        let driver = await Driver.findOne({ driverId: 'DR001' });
        
        if (!driver) {
            console.log('❌ Driver DR001 not found - Creating...');
            driver = new Driver({
                driverId: 'DR001',
                name: 'ESP32 Test Driver',
                email: 'esp32@test.com',
                phone: '1234567890',
                licenseNumber: 'ESP32-001',
                status: 'SAFE',
                isActive: true,
                isFired: false,
                drunkAttempts: 0
            });
            await driver.save();
            console.log('✅ Driver DR001 created');
        } else {
            console.log('✅ Driver DR001 exists');
            console.log(`   Status: ${driver.status}`);
            console.log(`   Active: ${driver.isActive}`);
            console.log(`   Fired: ${driver.isFired}`);
        }
        
        // 3. Check if Vehicle VH001 exists
        console.log('\n3️⃣ Checking Vehicle VH001...');
        const Vehicle = require('./models/Vehicle');
        let vehicle = await Vehicle.findOne({ vehicleId: 'VH001' });
        
        if (!vehicle) {
            console.log('❌ Vehicle VH001 not found - Creating...');
            vehicle = new Vehicle({
                vehicleId: 'VH001',
                licensePlate: 'ESP32-VH001',
                model: 'ESP32 Test Vehicle',
                year: 2024,
                capacity: 4,
                status: 'AVAILABLE',
                engineStatus: 'UNLOCKED',
                isLocked: false,
                driver: driver._id
            });
            await vehicle.save();
            console.log('✅ Vehicle VH001 created');
        } else {
            console.log('✅ Vehicle VH001 exists');
            console.log(`   Engine Status: ${vehicle.engineStatus}`);
            console.log(`   Locked: ${vehicle.isLocked}`);
        }
        
        // 4. Check recent alcohol tests
        console.log('\n4️⃣ Checking recent alcohol tests...');
        const AlcoholTest = require('./models/AlcoholTest');
        const recentTests = await AlcoholTest.find({ driverId: 'DR001' })
            .sort({ timestamp: -1 })
            .limit(5);
        
        if (recentTests.length === 0) {
            console.log('⚠️ No alcohol tests found for DR001');
        } else {
            console.log(`✅ Found ${recentTests.length} recent tests:`);
            recentTests.forEach((test, index) => {
                console.log(`   ${index + 1}. ${test.timestamp.toLocaleString()}`);
                console.log(`      Raw: ${test.rawSensorValue || 'N/A'}, Alcohol: ${(test.alcoholLevel * 100).toFixed(3)}%`);
                console.log(`      Result: ${test.result}, Engine: ${test.engineAction || 'N/A'}`);
            });
        }
        
        // 5. Test the smart-sensors endpoint
        console.log('\n5️⃣ Testing smart-sensors endpoint...');
        console.log('   Endpoint: POST /api/smart-sensors/smart-data');
        console.log('   This endpoint should receive ESP32 data');
        
        // 6. Check server configuration
        console.log('\n6️⃣ Server Configuration:');
        console.log(`   MongoDB URI: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management'}`);
        console.log(`   Expected ESP32 IP: Check Arduino code for serverURL`);
        
        console.log('\n' + '='.repeat(50));
        console.log('✅ Diagnostic Complete!\n');
        
        console.log('📋 NEXT STEPS:');
        console.log('1. Make sure server is running: node server.js');
        console.log('2. Check ESP32 Serial Monitor for HTTP response code');
        console.log('3. Verify ESP32 serverURL matches your computer IP');
        console.log('4. Check if port 3000 is accessible from ESP32');
        console.log('5. Try accessing: http://localhost:3000/api/smart-sensors/smart-status');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 MongoDB connection closed');
    }
}

diagnose();
