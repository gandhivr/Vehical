// Test GPS Dashboard Integration
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing GPS Dashboard Integration...\n');

// Test 1: Check if HTML file has monitoring section
console.log('Test 1: Checking HTML structure...');
const htmlPath = path.join(__dirname, 'public', 'modern-dashboard.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

const tests = {
    monitoringSection: htmlContent.includes('id="monitoring-section"'),
    trackingMap: htmlContent.includes('id="trackingMap"'),
    vehicleTrackingList: htmlContent.includes('id="vehicleTrackingList"'),
    trackingStats: htmlContent.includes('id="totalTrackedVehicles"'),
    leafletCSS: htmlContent.includes('leaflet.css'),
    leafletJS: htmlContent.includes('leaflet.js'),
    refreshMapBtn: htmlContent.includes('id="refreshMapBtn"')
};

Object.entries(tests).forEach(([test, passed]) => {
    console.log(`  ${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASS' : 'FAIL'}`);
});

// Test 2: Check CSS additions
console.log('\nTest 2: Checking CSS additions...');
const cssPath = path.join(__dirname, 'public', 'css', 'modern-transport.css');
const cssContent = fs.readFileSync(cssPath, 'utf8');

const cssTests = {
    trackingMapStyles: cssContent.includes('#trackingMap'),
    vehicleTrackingCard: cssContent.includes('.vehicle-tracking-card'),
    customMarker: cssContent.includes('.custom-vehicle-marker'),
    statusBadges: cssContent.includes('.status-en-route'),
    locateButton: cssContent.includes('.locate-btn'),
    responsiveDesign: cssContent.includes('@media (max-width: 992px)')
};

Object.entries(cssTests).forEach(([test, passed]) => {
    console.log(`  ${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASS' : 'FAIL'}`);
});

// Test 3: Check JavaScript additions
console.log('\nTest 3: Checking JavaScript additions...');
const jsPath = path.join(__dirname, 'public', 'js', 'modern-dashboard.js');
const jsContent = fs.readFileSync(jsPath, 'utf8');

const jsTests = {
    initializeVehicleMap: jsContent.includes('initializeVehicleMap()'),
    loadVehicleLocations: jsContent.includes('loadVehicleLocations()'),
    updateVehicleOnMap: jsContent.includes('updateVehicleOnMap(vehicle)'),
    createVehicleTrackingCard: jsContent.includes('createVehicleTrackingCard(vehicle)'),
    focusVehicle: jsContent.includes('focusVehicle(driverId)'),
    fitMapToAllVehicles: jsContent.includes('fitMapToAllVehicles()'),
    updateTrackingStats: jsContent.includes('updateTrackingStats()'),
    socketIOIntegration: jsContent.includes("socket.on('gps-update'"),
    sampleDataFallback: jsContent.includes('showSampleVehicleData()')
};

Object.entries(jsTests).forEach(([test, passed]) => {
    console.log(`  ${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASS' : 'FAIL'}`);
});

// Test 4: Check file structure
console.log('\nTest 4: Checking file structure...');
const fileTests = {
    htmlExists: fs.existsSync(htmlPath),
    cssExists: fs.existsSync(cssPath),
    jsExists: fs.existsSync(jsPath),
    gpsRoutesExists: fs.existsSync(path.join(__dirname, 'routes', 'gps.js')),
    liveTrackingExists: fs.existsSync(path.join(__dirname, 'public', 'live-tracking-map.html')),
    documentationExists: fs.existsSync(path.join(__dirname, 'GPS_DASHBOARD_INTEGRATION_COMPLETE.md'))
};

Object.entries(fileTests).forEach(([test, passed]) => {
    console.log(`  ${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASS' : 'FAIL'}`);
});

// Calculate overall results
const allTests = { ...tests, ...cssTests, ...jsTests, ...fileTests };
const totalTests = Object.keys(allTests).length;
const passedTests = Object.values(allTests).filter(v => v).length;
const failedTests = totalTests - passedTests;

console.log('\n' + '='.repeat(50));
console.log('📊 Test Summary:');
console.log('='.repeat(50));
console.log(`Total Tests: ${totalTests}`);
console.log(`✅ Passed: ${passedTests}`);
console.log(`❌ Failed: ${failedTests}`);
console.log(`Success Rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);

if (failedTests === 0) {
    console.log('\n🎉 All tests passed! GPS Dashboard Integration is complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Start the server: node server.js');
    console.log('2. Open: http://localhost:3000/modern-dashboard.html');
    console.log('3. Click "Live Tracking" in the sidebar');
    console.log('4. View the integrated GPS tracking map');
} else {
    console.log('\n⚠️  Some tests failed. Please review the integration.');
}

console.log('\n' + '='.repeat(50));
console.log('📄 Documentation: GPS_DASHBOARD_INTEGRATION_COMPLETE.md');
console.log('='.repeat(50));
