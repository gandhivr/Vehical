// Setup script for local network access
const os = require('os');
const fs = require('fs');

console.log('🌐 Setting Up Network Access\n');

// Get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const localIP = getLocalIP();

console.log('📍 Your Network Information:');
console.log('   Local IP: ' + localIP);
console.log('   Port: 3000');
console.log('');

console.log('🔗 Access URLs:');
console.log('   On this computer: http://localhost:3000');
console.log('   On same WiFi: http://' + localIP + ':3000');
console.log('');

console.log('📱 Share these URLs with users:');
console.log('   Admin Dashboard: http://' + localIP + ':3000/modern-dashboard.html');
console.log('   Driver Portal: http://' + localIP + ':3000/modern-driver-portal.html');
console.log('   Driver Navigation: http://' + localIP + ':3000/driver-navigation.html');
console.log('');

console.log('⚠️  IMPORTANT NOTES:');
console.log('   1. All users must be on the SAME WiFi network');
console.log('   2. Your computer must stay ON and connected');
console.log('   3. You may need to allow port 3000 in firewall');
console.log('   4. IP address may change if you reconnect to WiFi');
console.log('');

console.log('🔥 Windows Firewall Setup:');
console.log('   Run this command as Administrator:');
console.log('   netsh advfirewall firewall add rule name="Node.js Server" dir=in action=allow protocol=TCP localport=3000');
console.log('');

console.log('✅ Server Configuration:');

// Check if server.js needs updating
const serverJs = fs.readFileSync('server.js', 'utf8');

if (serverJs.includes("server.listen(PORT, '0.0.0.0'")) {
    console.log('   ✅ Server is already configured for network access');
} else {
    console.log('   ⚠️  Server needs configuration update');
    console.log('   Update server.js to listen on 0.0.0.0');
    console.log('');
    console.log('   Change this line:');
    console.log('   server.listen(PORT, () => {');
    console.log('');
    console.log('   To this:');
    console.log("   server.listen(PORT, '0.0.0.0', () => {");
}

console.log('');
console.log('🚀 To start server:');
console.log('   node server.js');
console.log('');

console.log('📖 For cloud deployment (accessible from anywhere):');
console.log('   Read DEPLOYMENT_GUIDE.md');
console.log('');

// Create a QR code URL (users can scan to access)
console.log('💡 TIP: Create QR codes for easy mobile access:');
console.log('   Go to: https://www.qr-code-generator.com/');
console.log('   Enter: http://' + localIP + ':3000/modern-driver-portal.html');
console.log('   Print QR code for drivers to scan');
console.log('');

// Save URLs to file
const urlsFile = `
# Access URLs for Transportation Management System

## On This Computer:
http://localhost:3000

## On Same WiFi Network:
http://${localIP}:3000

## Direct Links:
- Admin Dashboard: http://${localIP}:3000/modern-dashboard.html
- Driver Portal: http://${localIP}:3000/modern-driver-portal.html
- Driver Navigation: http://${localIP}:3000/driver-navigation.html
- Live Tracking: http://${localIP}:3000/driver-live-tracking.html

## Important:
- All users must be on the SAME WiFi network
- This computer must stay ON
- IP address: ${localIP}
- Port: 3000

## Firewall Command (Windows - Run as Administrator):
netsh advfirewall firewall add rule name="Node.js Server" dir=in action=allow protocol=TCP localport=3000

## For Internet Access:
See DEPLOYMENT_GUIDE.md for cloud hosting options.
`;

fs.writeFileSync('ACCESS_URLS.txt', urlsFile.trim());
console.log('✅ URLs saved to ACCESS_URLS.txt');
console.log('');

console.log('🎉 Setup complete! Start your server and share the URLs!');
