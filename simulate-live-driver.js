// Simulate a driver sending live location updates
const io = require('socket.io-client');

console.log('🚗 Simulating Live Driver Location Updates\n');
console.log('='.repeat(60));

// Connect to server
const socket = io('http://localhost:3000');

socket.on('connect', () => {
    console.log('✅ Connected to server');
    console.log('📍 Starting to send location updates...\n');
    
    let updateCount = 0;
    let latitude = 23.0225; // Starting position (Ahmedabad)
    let longitude = 72.5714;
    
    // Send location update every 3 seconds
    const interval = setInterval(() => {
        updateCount++;
        
        // Simulate movement (small changes in coordinates)
        latitude += (Math.random() - 0.5) * 0.001;
        longitude += (Math.random() - 0.5) * 0.001;
        
        const locationData = {
            driverId: 'DR999',
            driverName: 'Test Driver (Live)',
            latitude: latitude,
            longitude: longitude,
            accuracy: 10,
            speed: Math.floor(Math.random() * 60) + 20, // Random speed 20-80 km/h
            heading: Math.floor(Math.random() * 360),
            timestamp: new Date().toISOString()
        };
        
        // Send location update
        socket.emit('driver-location-update', locationData);
        
        console.log(`Update #${updateCount}:`);
        console.log(`   Driver: ${locationData.driverId} - ${locationData.driverName}`);
        console.log(`   Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        console.log(`   Speed: ${locationData.speed} km/h`);
        console.log(`   Time: ${new Date().toLocaleTimeString()}\n`);
        
        // Stop after 10 updates
        if (updateCount >= 10) {
            console.log('✅ Sent 10 location updates');
            console.log('\n📝 Check your admin dashboard:');
            console.log('   - You should see "DR999 - Test Driver (Live)" on the map');
            console.log('   - The marker should be updating every 3 seconds');
            console.log('   - Toast notifications should appear');
            console.log('\n🛑 Stopping simulation...');
            clearInterval(interval);
            setTimeout(() => {
                socket.disconnect();
                process.exit(0);
            }, 1000);
        }
    }, 3000);
});

socket.on('connect_error', (error) => {
    console.error('❌ Connection error:', error.message);
    console.log('\n💡 Make sure the server is running:');
    console.log('   node server.js');
    process.exit(1);
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
});

console.log('⏳ Connecting to server...');
console.log('📍 Will send location updates for DR999 - Test Driver');
console.log('\n💡 Open admin dashboard and go to Live Tracking section');
console.log('   http://localhost:3000/modern-dashboard.html\n');
