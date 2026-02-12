// Find your computer's IP address for ESP32
const os = require('os');

console.log('🔍 Finding your computer\'s IP address for ESP32...\n');
console.log('=' .repeat(60));

const interfaces = os.networkInterfaces();
let foundIPs = [];

for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
        // Skip internal and non-IPv4 addresses
        if (iface.family === 'IPv4' && !iface.internal) {
            foundIPs.push({
                name: name,
                address: iface.address,
                netmask: iface.netmask
            });
        }
    }
}

if (foundIPs.length === 0) {
    console.log('❌ No external IPv4 addresses found!');
    console.log('   Make sure you are connected to a network.');
} else {
    console.log('✅ Found IP addresses:\n');
    foundIPs.forEach((ip, index) => {
        console.log(`${index + 1}. Network: ${ip.name}`);
        console.log(`   IP Address: ${ip.address}`);
        console.log(`   Netmask: ${ip.netmask}`);
        console.log('');
    });
    
    console.log('=' .repeat(60));
    console.log('\n📝 UPDATE YOUR ESP32 CODE:\n');
    console.log('In arduino/vraj_smart_alcohol_monitor.ino, change this line:\n');
    console.log('   const char* serverURL = "http://10.27.132.121:3000";\n');
    console.log('To:\n');
    foundIPs.forEach((ip, index) => {
        console.log(`   Option ${index + 1}: const char* serverURL = "http://${ip.address}:3000";`);
    });
    
    console.log('\n🔧 STEPS TO FIX:');
    console.log('1. Copy one of the IP addresses above');
    console.log('2. Open arduino/vraj_smart_alcohol_monitor.ino');
    console.log('3. Update the serverURL line');
    console.log('4. Re-upload to ESP32');
    console.log('5. Open Serial Monitor to verify connection');
    
    console.log('\n✅ VERIFY CONNECTION:');
    console.log('   ESP32 should show: "✅ Smart Response (200)"');
    console.log('   Instead of: "❌ HTTP Error: -1"');
}

console.log('\n' + '='.repeat(60));
