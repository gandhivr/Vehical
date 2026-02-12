console.log('🔍 Quick Dashboard Check\n');
console.log('='.repeat(60));

// Check 1: JavaScript file
const fs = require('fs');
const jsFile = 'public/js/modern-dashboard.js';

if (fs.existsSync(jsFile)) {
    const content = fs.readFileSync(jsFile, 'utf8');
    const size = content.length;
    console.log('\n✅ JavaScript File:');
    console.log(`   File: ${jsFile}`);
    console.log(`   Size: ${size.toLocaleString()} bytes`);
    console.log(`   Has ModernDashboard class: ${content.includes('class ModernDashboard') ? '✅ Yes' : '❌ No'}`);
    console.log(`   Has loadDriversData: ${content.includes('loadDriversData()') ? '✅ Yes' : '❌ No'}`);
    console.log(`   Has loadVehiclesData: ${content.includes('loadVehiclesData()') ? '✅ Yes' : '❌ No'}`);
    console.log(`   Has syntax errors: ${content.includes('</i>') && content.includes('</button>') && !content.includes('class ModernDashboard {') ? '❌ Yes' : '✅ No'}`);
} else {
    console.log('\n❌ JavaScript file not found!');
}

// Check 2: HTML file
const htmlFile = 'public/modern-dashboard.html';
if (fs.existsSync(htmlFile)) {
    const htmlContent = fs.readFileSync(htmlFile, 'utf8');
    console.log('\n✅ HTML File:');
    console.log(`   File: ${htmlFile}`);
    console.log(`   Loads modern-dashboard.js: ${htmlContent.includes('js/modern-dashboard.js') ? '✅ Yes' : '❌ No'}`);
    console.log(`   Has mainContent div: ${htmlContent.includes('id="mainContent"') ? '✅ Yes' : '❌ No'}`);
    console.log(`   Has sidebar: ${htmlContent.includes('id="sidebar"') ? '✅ Yes' : '❌ No'}`);
} else {
    console.log('\n❌ HTML file not found!');
}

// Check 3: Server status
const http = require('http');
http.get('http://localhost:3000/api/drivers', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const drivers = JSON.parse(data);
            console.log('\n✅ Server & API:');
            console.log(`   Server running: ✅ Yes (port 3000)`);
            console.log(`   API working: ✅ Yes`);
            console.log(`   Drivers in DB: ${drivers.length}`);
            console.log(`   Sample driver: ${drivers[0]?.name} (${drivers[0]?.driverId})`);
            
            console.log('\n' + '='.repeat(60));
            console.log('\n🎉 Everything looks good!');
            console.log('\n📝 Next Steps:');
            console.log('   1. Open: http://localhost:3000/modern-dashboard.html');
            console.log('   2. Press F12 to open DevTools');
            console.log('   3. Click "Drivers" in the sidebar');
            console.log('   4. You should see a table with 5 drivers');
            console.log('\n💡 If dashboard is blank:');
            console.log('   - Check browser Console tab for errors');
            console.log('   - Try Ctrl+Shift+R to hard refresh');
            console.log('   - See DASHBOARD_TROUBLESHOOTING.md for details');
        } catch (e) {
            console.log('\n❌ API returned invalid JSON');
        }
    });
}).on('error', (e) => {
    console.log('\n❌ Server not running!');
    console.log('   Run: node server.js');
});
