// Script to add live tracking integration to admin dashboard
const fs = require('fs');

console.log('🔧 Adding Live Tracking Integration to Admin Dashboard\n');

const jsFile = 'public/js/modern-dashboard.js';
let content = fs.readFileSync(jsFile, 'utf8');

// 1. Update initSocket method to add live location listener
const oldInitSocket = `    initSocket() {
        if (typeof io !== 'undefined') {
            this.socket = io();
            
            this.socket.on('connect', () => {
                console.log('Connected to server');
            });
            
            this.socket.on('sensor-update', (data) => {
                this.handleRealtimeUpdate(data);
            });
            
            this.socket.on('real-time-data', (data) => {
                this.updateRealtimeDisplay(data);
            });
        }
    }`;

const newInitSocket = `    initSocket() {
        if (typeof io !== 'undefined') {
            this.socket = io();
            
            this.socket.on('connect', () => {
                console.log('Connected to server');
                // Join admin room to receive all location updates
                this.socket.emit('join-admin-room');
            });
            
            // Listen for live location updates from drivers
            this.socket.on('live-location-update', (data) => {
                console.log('📍 Live location update:', data.driverId, data.latitude, data.longitude);
                this.updateDriverLocationOnMap(data);
            });
            
            this.socket.on('sensor-update', (data) => {
                this.handleRealtimeUpdate(data);
            });
            
            this.socket.on('real-time-data', (data) => {
                this.updateRealtimeDisplay(data);
            });
        }
    }`;

if (content.includes(oldInitSocket)) {
    content = content.replace(oldInitSocket, newInitSocket);
    console.log('✅ Updated initSocket method');
} else {
    console.log('⚠️  Could not find exact initSocket method, adding listener manually...');
    
    // Try to add after socket.on('connect')
    const connectPattern = /this\.socket\.on\('connect', \(\) => \{[\s\S]*?console\.log\('Connected to server'\);[\s\S]*?\}\);/;
    if (connectPattern.test(content)) {
        content = content.replace(
            connectPattern,
            match => match.replace(
                "console.log('Connected to server');",
                `console.log('Connected to server');
                // Join admin room to receive all location updates
                this.socket.emit('join-admin-room');`
            )
        );
        console.log('✅ Added join-admin-room emit');
    }
    
    // Add live-location-update listener
    const sensorUpdatePattern = /this\.socket\.on\('sensor-update'/;
    if (sensorUpdatePattern.test(content)) {
        content = content.replace(
            sensorUpdatePattern,
            `// Listen for live location updates from drivers
            this.socket.on('live-location-update', (data) => {
                console.log('📍 Live location update:', data.driverId, data.latitude, data.longitude);
                this.updateDriverLocationOnMap(data);
            });
            
            this.socket.on('sensor-update'`
        );
        console.log('✅ Added live-location-update listener');
    }
}

// 2. Add updateDriverLocationOnMap method before the closing brace of the class
const methodToAdd = `
    updateDriverLocationOnMap(data) {
        const { driverId, driverName, latitude, longitude, speed, accuracy, timestamp } = data;
        
        if (!this.map || !latitude || !longitude) {
            console.log('Map not initialized or invalid coordinates');
            return;
        }
        
        console.log(\`Updating \${driverId} location on map: \${latitude}, \${longitude}\`);
        
        // Create vehicle object for updateVehicleOnMap
        const vehicle = {
            vehicleId: driverId,
            driverId: driverId,
            driverName: driverName || 'Driver',
            latitude: latitude,
            longitude: longitude,
            speed: speed || 0,
            status: 'Live Tracking',
            address: 'Real-time Location',
            model: 'Live',
            heading: data.heading || 0,
            lastUpdated: timestamp || new Date().toISOString()
        };
        
        // Update or create marker on map
        this.updateVehicleOnMap(vehicle);
        
        // Update vehicle list
        this.updateVehicleList();
        
        // Show toast notification (only for first update or significant changes)
        if (!this.lastLocationUpdate || !this.lastLocationUpdate[driverId]) {
            this.lastLocationUpdate = this.lastLocationUpdate || {};
            this.lastLocationUpdate[driverId] = Date.now();
            this.showToast(\`\${driverName} is now sharing location\`, 'info');
        }
    }
`;

// Find the last method before the closing brace of ModernDashboard class
const classEndPattern = /(\s+)(showProfile\(\)[\s\S]*?\n\s+\})\s*\n\s*\n\s*(showToast\()/;
if (classEndPattern.test(content)) {
    content = content.replace(classEndPattern, `$1$2${methodToAdd}\n\n    $3`);
    console.log('✅ Added updateDriverLocationOnMap method');
} else {
    console.log('⚠️  Could not find exact location, trying alternative...');
    
    // Try to add before showToast method
    const showToastPattern = /(    showToast\(message, type = 'info'\) \{)/;
    if (showToastPattern.test(content)) {
        content = content.replace(showToastPattern, methodToAdd + '\n\n$1');
        console.log('✅ Added updateDriverLocationOnMap method (alternative location)');
    }
}

// Write back to file
fs.writeFileSync(jsFile, content, 'utf8');

console.log('\n✅ Integration Complete!');
console.log('\n📝 What was added:');
console.log('   1. Socket.IO listener for live-location-update events');
console.log('   2. join-admin-room emit on connection');
console.log('   3. updateDriverLocationOnMap() method');
console.log('\n🎉 Admin dashboard now receives live location updates!');
console.log('\n📍 Test it:');
console.log('   1. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
console.log('   2. Go to Live Tracking section');
console.log('   3. Open driver tracking: http://localhost:3000/driver-live-tracking.html');
console.log('   4. Start tracking on driver side');
console.log('   5. Watch admin map update in real-time!');
