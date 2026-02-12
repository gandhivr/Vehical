const fs = require('fs');
const http = require('http');

console.log('🔍 Diagnosing Map Issue\n');
console.log('='.repeat(60));

// Check 1: Verify GPS endpoint returns data
console.log('\n1️⃣ Checking GPS Endpoint...');
http.get('http://localhost:3000/api/gps/all-locations', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const locations = JSON.parse(data);
            console.log(`   ✅ GPS API Status: ${res.statusCode}`);
            console.log(`   ✅ Vehicles returned: ${locations.length}`);
            
            if (locations.length > 0) {
                console.log('\n   📍 First vehicle data:');
                console.log(JSON.stringify(locations[0], null, 2));
            }
            
            checkJavaScript();
        } catch (e) {
            console.log('   ❌ Invalid JSON:', data);
        }
    });
}).on('error', (e) => {
    console.log('   ❌ Server error:', e.message);
});

function checkJavaScript() {
    console.log('\n2️⃣ Checking JavaScript Code...');
    
    const jsFile = 'public/js/modern-dashboard.js';
    const content = fs.readFileSync(jsFile, 'utf8');
    
    // Check for the loadGPSData method
    const loadGPSDataMatch = content.match(/async loadGPSData\(\) \{[\s\S]*?fetch\('([^']+)'\)/);
    if (loadGPSDataMatch) {
        console.log(`   ✅ loadGPSData method found`);
        console.log(`   📡 Fetching from: ${loadGPSDataMatch[1]}`);
    } else {
        console.log('   ❌ loadGPSData method not found or malformed');
    }
    
    // Check for updateVehicleOnMap
    if (content.includes('updateVehicleOnMap(vehicle)')) {
        console.log('   ✅ updateVehicleOnMap method found');
    } else {
        console.log('   ❌ updateVehicleOnMap method not found');
    }
    
    // Check for console.log statements
    const hasDebugLogs = content.includes('console.log(\'Loaded GPS locations:\'') || 
                         content.includes('console.log(\'Adding marker for');
    if (hasDebugLogs) {
        console.log('   ✅ Debug logging enabled');
    } else {
        console.log('   ⚠️  No debug logging found');
    }
    
    // Check for Leaflet initialization
    if (content.includes('L.map(\'vehicleMap\')')) {
        console.log('   ✅ Leaflet map initialization found');
    } else {
        console.log('   ❌ Leaflet map initialization not found');
    }
    
    checkHTML();
}

function checkHTML() {
    console.log('\n3️⃣ Checking HTML Structure...');
    
    const htmlFile = 'public/modern-dashboard.html';
    const content = fs.readFileSync(htmlFile, 'utf8');
    
    // Check for map container
    if (content.includes('id="vehicleMap"')) {
        console.log('   ✅ vehicleMap container found');
    } else {
        console.log('   ❌ vehicleMap container NOT found');
    }
    
    // Check for Leaflet library
    if (content.includes('leaflet.js')) {
        console.log('   ✅ Leaflet JS included');
    } else {
        console.log('   ❌ Leaflet JS NOT included');
    }
    
    if (content.includes('leaflet.css')) {
        console.log('   ✅ Leaflet CSS included');
    } else {
        console.log('   ❌ Leaflet CSS NOT included');
    }
    
    printDiagnosis();
}

function printDiagnosis() {
    console.log('\n' + '='.repeat(60));
    console.log('\n🔍 DIAGNOSIS:\n');
    console.log('The backend is working correctly (GPS API returns data).');
    console.log('The issue is likely in the browser JavaScript execution.\n');
    console.log('📝 To debug further:\n');
    console.log('1. Open browser DevTools (F12)');
    console.log('2. Go to Console tab');
    console.log('3. Look for these messages:');
    console.log('   - "Loaded GPS locations: [...]"');
    console.log('   - "Adding marker for VH001..."');
    console.log('   - Any red error messages\n');
    console.log('4. Go to Network tab');
    console.log('5. Filter by "gps"');
    console.log('6. Check if /api/gps/all-locations request succeeds\n');
    console.log('💡 Common issues:');
    console.log('   - Browser cache (try Ctrl+Shift+R)');
    console.log('   - JavaScript error preventing map initialization');
    console.log('   - Leaflet library not loading');
    console.log('   - CORS or network error\n');
    console.log('🔧 Quick fix: Clear browser cache and hard refresh');
}
