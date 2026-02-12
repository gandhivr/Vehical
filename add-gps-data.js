const mongoose = require('mongoose');
require('dotenv').config();

const Vehicle = require('./models/Vehicle');

async function addGPSData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Sample GPS locations in Ahmedabad, India area
        const gpsUpdates = [
            {
                vehicleId: 'VH001',
                driverId: 'DR001',
                location: {
                    latitude: 23.0225,
                    longitude: 72.5714,
                    address: 'Ahmedabad Railway Station, Gujarat'
                },
                speed: 45,
                heading: 90,
                status: 'En Route'
            },
            {
                vehicleId: 'VH002',
                driverId: 'DR002',
                location: {
                    latitude: 23.0359,
                    longitude: 72.5662,
                    address: 'Sabarmati Ashram, Ahmedabad'
                },
                speed: 30,
                heading: 180,
                status: 'En Route'
            },
            {
                vehicleId: 'VH003',
                driverId: 'DR003',
                location: {
                    latitude: 23.0300,
                    longitude: 72.5800,
                    address: 'Maninagar, Ahmedabad'
                },
                speed: 0,
                heading: 0,
                status: 'Parked'
            },
            {
                vehicleId: 'VH004',
                driverId: 'DR004',
                location: {
                    latitude: 23.0100,
                    longitude: 72.5600,
                    address: 'Paldi, Ahmedabad'
                },
                speed: 55,
                heading: 270,
                status: 'En Route'
            },
            {
                vehicleId: 'VH005',
                driverId: 'DR005',
                location: {
                    latitude: 23.0450,
                    longitude: 72.5750,
                    address: 'Satellite, Ahmedabad'
                },
                speed: 0,
                heading: 0,
                status: 'Maintenance'
            }
        ];

        console.log('📍 Adding GPS locations to vehicles...\n');

        for (const update of gpsUpdates) {
            const vehicle = await Vehicle.findOne({ vehicleId: update.vehicleId });
            
            if (vehicle) {
                vehicle.currentLocation = update.location;
                vehicle.speed = update.speed;
                vehicle.heading = update.heading;
                vehicle.status = update.status;
                vehicle.lastLocationUpdate = new Date();
                
                await vehicle.save();
                
                console.log(`✅ ${update.vehicleId} - ${update.location.address}`);
                console.log(`   Coordinates: ${update.location.latitude}, ${update.location.longitude}`);
                console.log(`   Speed: ${update.speed} km/h, Status: ${update.status}\n`);
            } else {
                console.log(`⚠️  Vehicle ${update.vehicleId} not found\n`);
            }
        }

        console.log('✅ GPS data added successfully!');
        console.log('\n📝 Next steps:');
        console.log('   1. Refresh the dashboard');
        console.log('   2. Click on "Live Tracking" section');
        console.log('   3. Map should show 5 vehicles in Ahmedabad area');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

addGPSData();
