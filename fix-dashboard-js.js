const fs = require('fs');

// Read the file
const content = fs.readFileSync('public/js/modern-dashboard.js', 'utf8');

// Find the position where the duplicate code starts
// The duplicate code starts after "document.head.appendChild(style);"
const marker = 'document.head.appendChild(style);';
const markerIndex = content.lastIndexOf(marker);

if (markerIndex === -1) {
    console.log('Marker not found!');
    process.exit(1);
}

// Keep everything up to and including the marker
const fixedContent = content.substring(0, markerIndex + marker.length);

// Write the fixed content
fs.writeFileSync('public/js/modern-dashboard.js', fixedContent, 'utf8');

console.log('✓ Fixed modern-dashboard.js');
console.log(`  Removed ${content.length - fixedContent.length} characters of duplicate code`);
console.log(`  New file size: ${fixedContent.length} characters`);
