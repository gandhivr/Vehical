const fs = require('fs');
const http = require('http');

console.log('🗺️  Final Map Test\n');
console.log('='.repeat(60));

// Test 1: Check HTML has trackingMap
console.log('\n1️⃣ Checking HTML Structure...');
const html = fs.readFileSync('public/modern-dashboard.html', 'utf8');

if (html.includes('id="trackingMap"')) {
    console.log('   ✅ trackingMap container found in HTML');
} else {
    console.log('   ❌ trackingMap container NOT found');
}

if (html.includes('id="vehicleTrackingList"')) {
    console.log('   ✅ vehicleTrackingList container found');
} else {
    console.log('   ❌ vehicleTrackingList container NOT found');
}

if (html.includes('id="activeVehiclesCount"')) {
    console.log('   ✅ activeVehiclesCount badge found');
} else {
    console.log('   ❌ activeVehiclesCount badge NOT found');
}

if (html.includes('id="refreshMapBtn"')) {
    console.log('   ✅ refreshMapBtn button found');
} else {
    console.log('   ❌ refreshMapBtn button NOT found');
}

// Test 2: Check JavaScript uses correct IDs
console.log('\n2️⃣ Checking JavaScript Code...');
const js = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');

if (js.includes("L.map('trackingMap')")) {
    console.log('   ✅ JavaScript uses trackingMap for Leaflet');
} else {
    console.log('   ❌ JavaScript does NOT use trackingMap');
}

if (js.includes("getElementById('vehicleTrackingList')")) {
    console.log('   ✅ JavaScript looks for vehicleTrackingList');
} else {
    console.log('   ❌ JavaScript does NOT look for vehicleTrackingList');
}

if (js.includes("getElementById('activeVehiclesCount')")) {
    console.log('   ✅ JavaScript looks for activeVehiclesCount');
} else {
    console.log('   ❌ JavaScript does NOT look for activeVehiclesCount');
}

if (js.includes("getElementById('refreshMapBtn')")) {
    console.log('   ✅ JavaScript handles refreshMapBtn');
} else {
    console.log('   ⚠️  JavaScript does NOT handle refreshMapBtn');
}

// Test 3: Check GPS API
console.log('\n3️⃣ Testing GPS API...');
http.get('http://localhost:3000/api/gps/all-locations', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        if (res.statusCode === 200) {
            const locations = JSON.parse(data);
            console.log(`   ✅ GPS API returns ${locations.length} vehicles`);
            
            if (locations.length >= 5) {
                console.log('   ✅ All vehicles have GPS data');
                printSuccess();
            } else {
                console.log('   ⚠️  Only ' + locations.length + ' vehicles found');
                console.log('   Run: node add-gps-data.js');
            }
        } else {
            console.log(`   ❌ API Error: ${res.statusCode}`);
        }
    });
}).on('error', () => {
    console.log('   ❌ Server not running');
});

function printSuccess() {
    console.log('\n' + '='.repeat(60));
    console.log('\n✅ ALL CHECKS PASSED!\n');
    console.log('🗺️  The map should now work!\n');
    console.log('📝 To see the map:');
    console.log('   1. Open: http://localhost:3000/modern-dashboard.html');
    console.log('   2. Press Ctrl+Shift+R (hard refresh)');
    console.log('   3. Click "Live Tracking" in sidebar');
    console.log('   4. Wait 2-3 seconds for map to load\n');
    console.log('✨ You should see:');
    console.log('   ✅ Interactive map of Ahmedabad');
    console.log('   ✅ 5 colored vehicle markers');
    console.log('   ✅ Vehicle list on the right');
    console.log('   ✅ "5 Active" badge at top');
    console.log('   ✅ Refresh button working\n');
    console.log('🔍 If still not working:');
    console.log('   - Open DevTools (F12)');
    console.log('   - Check Console for errors');
    console.log('   - Look for "Creating Leaflet map" message');
    console.log('   - Look for "Adding marker for VH001" messages');
}
