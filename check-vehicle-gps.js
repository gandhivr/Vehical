const mongoose = require('mongoose');
require('dotenv').config();

const Vehicle = require('./models/Vehicle');
const Driver = require('./models/Driver');

async function checkGPS() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        const vehicles = await Vehicle.find({}).populate('assignedDriver', 'name driverId');
        
        console.log(`📊 Total vehicles: ${vehicles.length}\n`);
        
        vehicles.forEach((v, i) => {
            console.log(`${i + 1}. ${v.vehicleId} - ${v.make} ${v.model}`);
            console.log(`   Active: ${v.isActive}`);
            console.log(`   Driver: ${v.assignedDriver?.name || 'None'}`);
            console.log(`   Location: ${JSON.stringify(v.location)}`);
            console.log(`   Current Location: ${JSON.stringify(v.currentLocation)}`);
            console.log(`   Speed: ${v.speed}, Status: ${v.status}`);
            console.log(`   Last Update: ${v.lastLocationUpdate}\n`);
        });

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkGPS();
