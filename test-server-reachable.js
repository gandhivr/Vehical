// Test if server is reachable
const http = require('http');
const os = require('os');

console.log('🔍 Testing Server Reachability\n');
console.log('=' .repeat(60));

// Get all network interfaces
const interfaces = os.networkInterfaces();
let ips = [];

for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
            ips.push(iface.address);
        }
    }
}

console.log('📡 Your Computer IPs:');
ips.forEach(ip => console.log(`   ${ip}`));
console.log('');

// Test localhost
console.log('1️⃣ Testing localhost:3000...');
testEndpoint('localhost', 3000);

// Test each IP
ips.forEach((ip, index) => {
    console.log(`${index + 2}️⃣ Testing ${ip}:3000...`);
    testEndpoint(ip, 3000);
});

function testEndpoint(host, port) {
    const options = {
        hostname: host,
        port: port,
        path: '/api/smart-sensors/smart-status',
        method: 'GET',
        timeout: 3000
    };

    const req = http.request(options, (res) => {
        if (res.statusCode === 200) {
            console.log(`   ✅ ${host}:${port} is REACHABLE`);
            console.log(`   👉 Use this in ESP32: const char* serverURL = "http://${host}:${port}";`);
        } else {
            console.log(`   ⚠️ ${host}:${port} responded with status ${res.statusCode}`);
        }
        console.log('');
    });

    req.on('error', (error) => {
        console.log(`   ❌ ${host}:${port} is NOT REACHABLE`);
        console.log(`   Error: ${error.message}`);
        console.log('');
    });

    req.on('timeout', () => {
        console.log(`   ⏱️ ${host}:${port} TIMEOUT (no response)`);
        console.log('');
        req.destroy();
    });

    req.end();
}

setTimeout(() => {
    console.log('=' .repeat(60));
    console.log('\n📋 INSTRUCTIONS:');
    console.log('1. Find the IP that shows ✅ REACHABLE');
    console.log('2. Update ESP32 code with that IP');
    console.log('3. Make sure ESP32 and computer are on SAME WiFi network');
    console.log('4. Check Windows Firewall is not blocking port 3000');
}, 5000);
