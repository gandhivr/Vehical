// Quick test to check if ESP32 data is reaching server
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');

// Check latest sensor data
async function checkData() {
    try {
        const SensorData = mongoose.model('SensorData', new mongoose.Schema({}, { strict: false, collection: 'sensordatas' }));
        
        console.log('🔍 Checking for ESP32 data in database...\n');
        
        const latestData = await SensorData.find().sort({ timestamp: -1 }).limit(5);
        
        if (latestData.length === 0) {
            console.log('❌ NO DATA FOUND in database!');
            console.log('\n📋 This means:');
            console.log('   1. ESP32 is NOT sending data to server');
            console.log('   2. OR server is NOT saving data to database');
            console.log('\n🔧 Check:');
            console.log('   - Is server running? (node server.js)');
            console.log('   - Does Serial Monitor show "✅ Response: 200"?');
            console.log('   - Check server IP in ESP32 code');
        } else {
            console.log('✅ FOUND DATA in database!\n');
            latestData.forEach((data, index) => {
                console.log(`📊 Record ${index + 1}:`);
                console.log(`   Vehicle: ${data.vehicleId}`);
                console.log(`   Driver: ${data.driverId}`);
                console.log(`   Raw Value: ${data.rawSensorValue}`);
                console.log(`   BAC: ${data.alcoholLevel}`);
                console.log(`   Time: ${new Date(data.timestamp).toLocaleString()}`);
                console.log('');
            });
            
            const lastUpdate = new Date(latestData[0].timestamp);
            const now = new Date();
            const secondsAgo = Math.floor((now - lastUpdate) / 1000);
            
            console.log(`⏰ Last update was ${secondsAgo} seconds ago`);
            
            if (secondsAgo > 10) {
                console.log('⚠️ WARNING: Data is OLD (more than 10 seconds)');
                console.log('   ESP32 might have stopped sending data');
            } else {
                console.log('✅ Data is FRESH! ESP32 is working!');
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        mongoose.connection.close();
    }
}

checkData();
