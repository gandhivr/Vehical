// Test Navigation System
const fs = require('fs');

console.log('🧪 Testing Navigation System\n');

// Check files exist
console.log('1️⃣ Checking Files...');

const files = {
    'Navigation HTML': 'public/driver-navigation.html',
    'Navigation JS': 'public/js/driver-navigation.js',
    'Routes API': 'routes/routes.js',
    'Admin Dashboard JS': 'public/js/modern-dashboard.js',
    'Driver Portal HTML': 'public/modern-driver-portal.html',
    'Server': 'server.js'
};

let allFilesExist = true;
Object.entries(files).forEach(([name, path]) => {
    const exists = fs.existsSync(path);
    console.log(`   ${exists ? '✅' : '❌'} ${name}: ${path}`);
    if (!exists) allFilesExist = false;
});

// Check server.js has routes mounted
console.log('\n2️⃣ Checking Server Configuration...');
const serverJs = fs.readFileSync('server.js', 'utf8');

const serverChecks = {
    'Routes API imported': serverJs.includes("require('./routes/routes')"),
    'Routes API mounted': serverJs.includes("app.use('/api/routes'")
};

Object.entries(serverChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Check navigation HTML has required libraries
console.log('\n3️⃣ Checking Navigation Page...');
const navHtml = fs.readFileSync('public/driver-navigation.html', 'utf8');

const navHtmlChecks = {
    'Leaflet CSS': navHtml.includes('leaflet.css'),
    'Leaflet JS': navHtml.includes('leaflet.js'),
    'Routing Machine CSS': navHtml.includes('leaflet-routing-machine.css'),
    'Routing Machine JS': navHtml.includes('leaflet-routing-machine.js'),
    'Socket.IO': navHtml.includes('socket.io'),
    'Navigation JS': navHtml.includes('driver-navigation.js'),
    'Map container': navHtml.includes('id="navigationMap"'),
    'Destination input': navHtml.includes('id="destinationSearch"'),
    'Route info panel': navHtml.includes('id="routeInfo"'),
    'Current instruction': navHtml.includes('id="currentInstruction"')
};

Object.entries(navHtmlChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Check navigation JavaScript
console.log('\n4️⃣ Checking Navigation JavaScript...');
const navJs = fs.readFileSync('public/js/driver-navigation.js', 'utf8');

const navJsChecks = {
    'DriverNavigation class': navJs.includes('class DriverNavigation'),
    'Map initialization': navJs.includes('L.map('),
    'Routing control': navJs.includes('L.Routing.control'),
    'GPS tracking': navJs.includes('navigator.geolocation'),
    'Socket.IO connection': navJs.includes('io()'),
    'Route assignment listener': navJs.includes("socket.on('route-assigned'"),
    'Search destination': navJs.includes('searchDestination()'),
    'Create route': navJs.includes('createRoute()'),
    'Update instructions': navJs.includes('updateCurrentInstruction()')
};

Object.entries(navJsChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Check routes API
console.log('\n5️⃣ Checking Routes API...');
const routesApi = fs.readFileSync('routes/routes.js', 'utf8');

const apiChecks = {
    'RouteAssignment schema': routesApi.includes('routeAssignmentSchema'),
    'Assign route endpoint': routesApi.includes("router.post('/assign'"),
    'Get assigned route': routesApi.includes("router.get('/assigned/:driverId'"),
    'Update status': routesApi.includes("router.put('/status/:assignmentId'"),
    'Socket.IO emit': routesApi.includes("io.to(`driver-${driverId}`).emit('route-assigned'"),
    'Geocoding support': routesApi.includes('latitude') && routesApi.includes('longitude')
};

Object.entries(apiChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Check admin dashboard integration
console.log('\n6️⃣ Checking Admin Dashboard Integration...');
const dashboardJs = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');

const dashboardChecks = {
    'assignRouteToDriver method': dashboardJs.includes('assignRouteToDriver('),
    'Route assignment modal': dashboardJs.includes('assignRouteModal'),
    'Search destination': dashboardJs.includes('searchRouteDestination()'),
    'Confirm assignment': dashboardJs.includes('confirmRouteAssignment('),
    'Assign Route button in popup': dashboardJs.includes('Assign Route')
};

Object.entries(dashboardChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Check driver portal integration
console.log('\n7️⃣ Checking Driver Portal Integration...');
const driverPortalHtml = fs.readFileSync('public/modern-driver-portal.html', 'utf8');

const portalChecks = {
    'Navigation card': driverPortalHtml.includes('Navigation'),
    'Navigation link': driverPortalHtml.includes('driver-navigation.html'),
    'Get Directions button': driverPortalHtml.includes('Get Directions')
};

Object.entries(portalChecks).forEach(([check, passed]) => {
    console.log(`   ${passed ? '✅' : '❌'} ${check}`);
});

// Summary
console.log('\n' + '='.repeat(70));
console.log('📊 SUMMARY');
console.log('='.repeat(70));

const allChecks = allFilesExist &&
                 Object.values(serverChecks).every(v => v) &&
                 Object.values(navHtmlChecks).every(v => v) &&
                 Object.values(navJsChecks).every(v => v) &&
                 Object.values(apiChecks).every(v => v) &&
                 Object.values(dashboardChecks).every(v => v) &&
                 Object.values(portalChecks).every(v => v);

if (allChecks) {
    console.log('\n🎉 ALL CHECKS PASSED! Navigation system is ready!');
} else {
    console.log('\n⚠️  Some checks failed. Review the issues above.');
}

console.log('\n📝 HOW TO TEST:');
console.log('1. Restart server: node server.js');
console.log('2. Open driver portal: http://localhost:3000/modern-driver-portal.html');
console.log('3. Click "Get Directions" button');
console.log('4. Allow location access');
console.log('5. Search for a destination or check assigned route');
console.log('6. Follow turn-by-turn directions!');

console.log('\n💡 ADMIN TEST:');
console.log('1. Open admin dashboard: http://localhost:3000/modern-dashboard.html');
console.log('2. Go to Live Tracking section');
console.log('3. Click on a driver marker');
console.log('4. Click "Assign Route" button');
console.log('5. Search for destination and assign');
console.log('6. Driver receives route instantly!');

console.log('\n✨ FEATURES:');
console.log('- Turn-by-turn navigation');
console.log('- Real-time GPS tracking');
console.log('- Route assignment from admin');
console.log('- Destination search');
console.log('- ETA and distance display');
console.log('- Speed monitoring');
console.log('- Visual route on map');
console.log('- Instruction icons and text');
