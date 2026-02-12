const mongoose = require('mongoose');
require('dotenv').config();

const Driver = require('./models/Driver');

async function addDriverGPSData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // GPS locations for drivers in Ahmedabad, India area
        const driverGPSData = [
            {
                driverId: 'DR001',
                location: {
                    latitude: 23.0225,
                    longitude: 72.5714,
                    address: 'Ahmedabad Railway Station, Gujarat',
                    lastUpdated: new Date()
                },
                speed: 45,
                heading: 90
            },
            {
                driverId: 'DR002',
                location: {
                    latitude: 23.0359,
                    longitude: 72.5662,
                    address: 'Sabarmati Ashram, Ahmedabad',
                    lastUpdated: new Date()
                },
                speed: 30,
                heading: 180
            },
            {
                driverId: 'DR003',
                location: {
                    latitude: 23.0300,
                    longitude: 72.5800,
                    address: 'Maninagar, Ahmedabad',
                    lastUpdated: new Date()
                },
                speed: 0,
                heading: 0
            },
            {
                driverId: 'DR004',
                location: {
                    latitude: 23.0100,
                    longitude: 72.5600,
                    address: 'Paldi, Ahmedabad',
                    lastUpdated: new Date()
                },
                speed: 55,
                heading: 270
            },
            {
                driverId: 'DR005',
                location: {
                    latitude: 23.0450,
                    longitude: 72.5750,
                    address: 'Satellite, Ahmedabad',
                    lastUpdated: new Date()
                },
                speed: 0,
                heading: 0
            }
        ];

        console.log('📍 Adding GPS locations to drivers...\n');

        for (const data of driverGPSData) {
            const driver = await Driver.findOne({ driverId: data.driverId });
            
            if (driver) {
                driver.location = data.location;
                
                // Add speed and heading if fields exist
                if (driver.schema.path('speed')) {
                    driver.speed = data.speed;
                }
                if (driver.schema.path('heading')) {
                    driver.heading = data.heading;
                }
                
                await driver.save();
                
                console.log(`✅ ${data.driverId} - ${driver.name}`);
                console.log(`   Location: ${data.location.latitude}, ${data.location.longitude}`);
                console.log(`   Address: ${data.location.address}`);
                console.log(`   Speed: ${data.speed} km/h\n`);
            } else {
                console.log(`⚠️  Driver ${data.driverId} not found\n`);
            }
        }

        console.log('✅ Driver GPS data added successfully!');
        console.log('\n📝 Next steps:');
        console.log('   1. Refresh admin dashboard');
        console.log('   2. Go to Live Tracking section');
        console.log('   3. You should see DR001-DR005 markers');
        console.log('   4. Open driver portal to start live tracking');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

addDriverGPSData();
