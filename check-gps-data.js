// Check GPS data in database
const mongoose = require('mongoose');
require('dotenv').config();

const Driver = require('./models/Driver');
const Vehicle = require('./models/Vehicle');

async function checkGPSData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/driver_management');
        console.log('✅ Connected to MongoDB\n');
        
        console.log('📍 GPS DATA IN DATABASE\n');
        console.log('='.repeat(70));
        
        // Check drivers with GPS data
        console.log('\n👤 DRIVERS WITH GPS DATA:');
        console.log('-'.repeat(70));
        
        const drivers = await Driver.find({ isActive: true });
        let driverCount = 0;
        
        for (const driver of drivers) {
            if (driver.location && driver.location.latitude && driver.location.longitude) {
                driverCount++;
                console.log(`\n${driver.driverId} - ${driver.name}`);
                console.log(`   Latitude:  ${driver.location.latitude}`);
                console.log(`   Longitude: ${driver.location.longitude}`);
                console.log(`   Address:   ${driver.location.address || 'N/A'}`);
                console.log(`   Status:    ${driver.status}`);
                console.log(`   Updated:   ${driver.location.lastUpdated || driver.updatedAt}`);
            }
        }
        
        if (driverCount === 0) {
            console.log('\n   ⚠️  No drivers with GPS data found');
            console.log('   Run: node add-driver-gps-data.js');
        } else {
            console.log(`\n   Total: ${driverCount} drivers with GPS data`);
        }
        
        // Check vehicles with GPS data
        console.log('\n\n🚛 VEHICLES WITH GPS DATA:');
        console.log('-'.repeat(70));
        
        const vehicles = await Vehicle.find({ isActive: true }).populate('assignedDriver', 'name driverId');
        let vehicleCount = 0;
        
        for (const vehicle of vehicles) {
            const loc = vehicle.currentLocation || vehicle.location;
            
            if (loc && loc.latitude && loc.longitude) {
                vehicleCount++;
                console.log(`\n${vehicle.vehicleId} - ${vehicle.make} ${vehicle.model}`);
                console.log(`   Latitude:  ${loc.latitude}`);
                console.log(`   Longitude: ${loc.longitude}`);
                console.log(`   Address:   ${loc.address || 'N/A'}`);
                console.log(`   Driver:    ${vehicle.assignedDriver?.name || 'Unassigned'}`);
                console.log(`   Status:    ${vehicle.status}`);
                console.log(`   Updated:   ${vehicle.lastLocationUpdate || vehicle.updatedAt}`);
            }
        }
        
        if (vehicleCount === 0) {
            console.log('\n   ⚠️  No vehicles with GPS data found');
            console.log('   Run: node add-gps-data.js');
        } else {
            console.log(`\n   Total: ${vehicleCount} vehicles with GPS data`);
        }
        
        // Summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 SUMMARY');
        console.log('='.repeat(70));
        console.log(`\n   Drivers with GPS:  ${driverCount}`);
        console.log(`   Vehicles with GPS: ${vehicleCount}`);
        console.log(`   Total Locations:   ${driverCount + vehicleCount}`);
        
        console.log('\n💡 WHAT THIS MEANS:');
        if (driverCount > 0 && vehicleCount > 0) {
            console.log('   ✅ Admin map will show both drivers and vehicles');
            console.log('   ✅ Static locations from database are ready');
            console.log('   ✅ Live tracking will add real-time driver locations');
        } else if (vehicleCount > 0) {
            console.log('   ✅ Admin map will show vehicles');
            console.log('   ⚠️  No driver GPS data - only live tracking will show drivers');
        } else {
            console.log('   ⚠️  No GPS data in database');
            console.log('   ℹ️  Map will only show live tracking when drivers open portal');
        }
        
        console.log('\n📍 TESTING:');
        console.log('   1. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
        console.log('   2. Go to "Live Tracking" section');
        console.log('   3. Map should show:');
        if (driverCount > 0) {
            console.log(`      - ${driverCount} driver markers (👤 orange) from database`);
        }
        if (vehicleCount > 0) {
            console.log(`      - ${vehicleCount} vehicle markers (🚛 green) from database`);
        }
        console.log('   4. Open driver portal to add live tracking');
        console.log('   5. Live driver locations will appear in real-time');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n✅ Disconnected from MongoDB');
    }
}

checkGPSData();
