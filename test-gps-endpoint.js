const http = require('http');

function testGPS() {
    console.log('🧪 Testing GPS Endpoint\n');
    console.log('='.repeat(60));
    
    http.get('http://localhost:3000/api/gps/all-locations', (res) => {
        let data = '';
        
        res.on('data', chunk => data += chunk);
        
        res.on('end', () => {
            console.log(`\n✅ Status: ${res.statusCode}`);
            
            if (res.statusCode === 200) {
                try {
                    const locations = JSON.parse(data);
                    console.log(`\n📍 Found ${locations.length} vehicles with GPS data:\n`);
                    
                    locations.forEach((loc, i) => {
                        console.log(`${i + 1}. ${loc.vehicleId} - ${loc.model}`);
                        console.log(`   Driver: ${loc.driverName} (${loc.driverId})`);
                        console.log(`   Location: ${loc.latitude}, ${loc.longitude}`);
                        console.log(`   Address: ${loc.address}`);
                        console.log(`   Speed: ${loc.speed} km/h, Status: ${loc.status}`);
                        console.log(`   Last Update: ${new Date(loc.lastUpdated).toLocaleString()}\n`);
                    });
                    
                    if (locations.length > 0) {
                        console.log('✅ GPS endpoint is working!');
                        console.log('\n📝 The map should now display these vehicles.');
                        console.log('   Refresh the dashboard and click "Live Tracking"');
                    } else {
                        console.log('⚠️  No GPS data found. Run: node add-gps-data.js');
                    }
                    
                } catch (e) {
                    console.log('❌ Invalid JSON response');
                    console.log(data);
                }
            } else {
                console.log(`❌ Error: ${res.statusCode}`);
                console.log(data);
            }
        });
        
    }).on('error', (e) => {
        console.log('❌ Server not responding');
        console.log('   Make sure server is running: node server.js');
    });
}

testGPS();
