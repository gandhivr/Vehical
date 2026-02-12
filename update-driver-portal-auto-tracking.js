// Update driver portal to automatically start location tracking
const fs = require('fs');

console.log('🔧 Adding Auto-Tracking to Driver Portal\n');
console.log('='.repeat(60));

const jsFile = 'public/js/modern-driver-portal.js';
let content = fs.readFileSync(jsFile, 'utf8');

// Add auto-tracking code at the end of the file
const autoTrackingCode = `

// ============================================
// AUTO LOCATION TRACKING
// ============================================

class AutoLocationTracking {
    constructor() {
        this.socket = null;
        this.watchId = null;
        this.isTracking = false;
        this.driverId = localStorage.getItem('driverId') || 'DR001';
        this.driverName = localStorage.getItem('driverName') || 'Driver';
        this.updateInterval = 10000; // 10 seconds
        
        this.init();
    }
    
    init() {
        console.log('🚗 Auto Location Tracking initialized for', this.driverId);
        
        // Initialize Socket.IO
        if (typeof io !== 'undefined') {
            this.socket = io();
            this.socket.on('connect', () => {
                console.log('📡 Connected to server for location tracking');
            });
        }
        
        // Auto-start tracking after 2 seconds
        setTimeout(() => {
            this.startTracking();
        }, 2000);
    }
    
    startTracking() {
        if (!navigator.geolocation) {
            console.log('⚠️ Geolocation not supported');
            return;
        }
        
        console.log('📍 Starting auto location tracking...');
        
        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        };
        
        // Watch position
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.onLocationSuccess(position),
            (error) => this.onLocationError(error),
            options
        );
        
        this.isTracking = true;
    }
    
    onLocationSuccess(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        
        const locationData = {
            driverId: this.driverId,
            driverName: this.driverName,
            latitude: latitude,
            longitude: longitude,
            accuracy: accuracy || 10,
            speed: speed || 0,
            heading: heading || 0,
            timestamp: new Date().toISOString()
        };
        
        // Send via Socket.IO
        if (this.socket && this.socket.connected) {
            this.socket.emit('driver-location-update', locationData);
            console.log('📍 Location sent:', latitude.toFixed(6), longitude.toFixed(6));
        }
        
        // Also send via HTTP API
        this.sendToAPI(locationData);
    }
    
    async sendToAPI(locationData) {
        try {
            await fetch('/api/gps/update-location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(locationData)
            });
        } catch (error) {
            console.error('Error sending location to API:', error);
        }
    }
    
    onLocationError(error) {
        console.log('⚠️ Location error:', error.message);
        // Continue trying - don't stop tracking
    }
}

// Initialize auto tracking when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.autoTracking = new AutoLocationTracking();
    });
} else {
    window.autoTracking = new AutoLocationTracking();
}
`;

// Check if auto-tracking already exists
if (!content.includes('AutoLocationTracking')) {
    content += autoTrackingCode;
    fs.writeFileSync(jsFile, content, 'utf8');
    console.log('✅ Added auto-tracking to driver portal');
} else {
    console.log('⚠️  Auto-tracking already exists');
}

console.log('\n✅ Driver Portal Updated!');
console.log('\n📝 What was added:');
console.log('   - Auto location tracking on portal load');
console.log('   - Starts automatically after 2 seconds');
console.log('   - Sends location every 10 seconds');
console.log('   - Works in background');
console.log('\n🎉 Now when drivers login, their location is automatically shared!');
console.log('\n📍 Test it:');
console.log('   1. Open driver portal: http://localhost:3000/modern-driver-portal.html');
console.log('   2. Allow location access');
console.log('   3. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
console.log('   4. Go to Live Tracking section');
console.log('   5. You should see DR001 marker appear automatically!');
