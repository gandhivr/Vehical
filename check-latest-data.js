// Check latest ESP32 data in database
const mongoose = require('mongoose');
require('dotenv').config();

async function checkLatestData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
        
        const AlcoholTest = require('./models/AlcoholTest');
        
        console.log('🔍 Checking latest ESP32 data...\n');
        
        // Get last 5 tests
        const tests = await AlcoholTest.find({ driverId: 'DR001' })
            .sort({ timestamp: -1 })
            .limit(5);
        
        if (tests.length === 0) {
            console.log('❌ No data found for DR001');
        } else {
            console.log(`✅ Found ${tests.length} recent tests:\n`);
            tests.forEach((test, index) => {
                const timeAgo = Math.floor((Date.now() - test.timestamp) / 1000);
                console.log(`${index + 1}. ${test.timestamp.toLocaleString()} (${timeAgo}s ago)`);
                console.log(`   Raw: ${test.rawSensorValue || 'N/A'}`);
                console.log(`   Alcohol: ${(test.alcoholLevel * 100).toFixed(3)}%`);
                console.log(`   Result: ${test.result}`);
                console.log(`   Engine: ${test.engineAction || 'N/A'}`);
                console.log('');
            });
            
            const latestTest = tests[0];
            const ageSeconds = Math.floor((Date.now() - latestTest.timestamp) / 1000);
            
            console.log('📊 Latest Data Summary:');
            console.log(`   Age: ${ageSeconds} seconds old`);
            console.log(`   Raw Value: ${latestTest.rawSensorValue}`);
            console.log(`   Status: ${latestTest.result}`);
            
            if (ageSeconds > 10) {
                console.log('\n⚠️ WARNING: Data is more than 10 seconds old!');
                console.log('   ESP32 might not be sending data');
                console.log('   Check ESP32 Serial Monitor for errors');
            } else {
                console.log('\n✅ Data is fresh! ESP32 is working');
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
    }
}

checkLatestData();
