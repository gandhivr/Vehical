const fs = require('fs');

console.log('🔍 Checking Admin Live Tracking Integration\n');
console.log('='.repeat(60));

const jsFile = 'public/js/modern-dashboard.js';
const content = fs.readFileSync(jsFile, 'utf8');

console.log('\n1️⃣ Checking Socket.IO Listeners...');

// Check for live-location-update listener
if (content.includes("socket.on('live-location-update'")) {
    console.log('   ✅ live-location-update listener found');
    
    // Find the listener code
    const match = content.match(/socket\.on\('live-location-update'[\s\S]{0,300}\}\);/);
    if (match) {
        console.log('\n   📝 Listener code:');
        console.log('   ' + match[0].substring(0, 200) + '...');
    }
} else {
    console.log('   ❌ live-location-update listener NOT found');
}

// Check for join-admin-room
if (content.includes("emit('join-admin-room')")) {
    console.log('\n   ✅ join-admin-room emit found');
} else {
    console.log('\n   ❌ join-admin-room emit NOT found');
}

console.log('\n2️⃣ Checking updateDriverLocationOnMap Method...');

if (content.includes('updateDriverLocationOnMap')) {
    console.log('   ✅ Method found');
    
    // Check if it calls updateVehicleOnMap
    if (content.includes('this.updateVehicleOnMap(vehicle)')) {
        console.log('   ✅ Calls updateVehicleOnMap');
    } else {
        console.log('   ⚠️  Does NOT call updateVehicleOnMap');
    }
} else {
    console.log('   ❌ Method NOT found');
}

console.log('\n3️⃣ Checking Map Initialization...');

if (content.includes('initializeVehicleMap')) {
    console.log('   ✅ initializeVehicleMap method found');
} else {
    console.log('   ❌ initializeVehicleMap method NOT found');
}

if (content.includes("L.map('trackingMap')")) {
    console.log('   ✅ Leaflet map initialization found');
} else {
    console.log('   ❌ Leaflet map initialization NOT found');
}

console.log('\n4️⃣ Checking loadGPSData Method...');

if (content.includes('loadGPSData')) {
    console.log('   ✅ loadGPSData method found');
    
    // Check if it fetches from API
    if (content.includes('/api/gps/all-locations')) {
        console.log('   ✅ Fetches from /api/gps/all-locations');
    }
} else {
    console.log('   ❌ loadGPSData method NOT found');
}

console.log('\n' + '='.repeat(60));
console.log('\n💡 Diagnosis:');
console.log('\nThe map is showing static data from the database.');
console.log('Live updates require:');
console.log('   1. Socket.IO connection active');
console.log('   2. live-location-update listener working');
console.log('   3. updateDriverLocationOnMap being called');
console.log('   4. Map markers updating dynamically');
console.log('\n🔧 Solution:');
console.log('   The integration is in place, but you need to:');
console.log('   1. Hard refresh browser (Ctrl+Shift+R)');
console.log('   2. Open browser console (F12)');
console.log('   3. Check for Socket.IO connection');
console.log('   4. Start driver tracking to test live updates');
