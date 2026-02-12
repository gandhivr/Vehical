// Validation script for all modern pages
const fs = require('fs');
const path = require('path');

function validateHTML(filePath) {
    console.log(`\n🔍 Validating ${filePath}...`);
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Check for basic HTML structure
        const checks = [
            { test: content.includes('<!DOCTYPE html>'), message: 'DOCTYPE declaration' },
            { test: content.includes('<html'), message: 'HTML tag' },
            { test: content.includes('<head>'), message: 'HEAD tag' },
            { test: content.includes('<body>'), message: 'BODY tag' },
            { test: content.includes('</html>'), message: 'Closing HTML tag' },
            { test: content.includes('</body>'), message: 'Closing BODY tag' },
            { test: !content.includes('onclick='), message: 'No inline onclick handlers' },
            { test: content.includes('modern-transport.css'), message: 'Modern CSS included' }
        ];
        
        let passed = 0;
        let failed = 0;
        
        checks.forEach(check => {
            if (check.test) {
                console.log(`  ✅ ${check.message}`);
                passed++;
            } else {
                console.log(`  ❌ ${check.message}`);
                failed++;
            }
        });
        
        console.log(`  📊 Results: ${passed} passed, ${failed} failed`);
        return failed === 0;
        
    } catch (error) {
        console.log(`  ❌ Error reading file: ${error.message}`);
        return false;
    }
}

function validateJS(filePath) {
    console.log(`\n🔍 Validating ${filePath}...`);
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Check for basic JavaScript structure
        const checks = [
            { test: content.includes('class '), message: 'ES6 class structure' },
            { test: content.includes('addEventListener'), message: 'Event listeners' },
            { test: content.includes('DOMContentLoaded'), message: 'DOM ready handler' },
            { test: !content.includes('onclick='), message: 'No inline onclick' },
            { test: content.includes('showToast'), message: 'Toast notifications' }
        ];
        
        let passed = 0;
        let failed = 0;
        
        checks.forEach(check => {
            if (check.test) {
                console.log(`  ✅ ${check.message}`);
                passed++;
            } else {
                console.log(`  ❌ ${check.message}`);
                failed++;
            }
        });
        
        console.log(`  📊 Results: ${passed} passed, ${failed} failed`);
        return failed === 0;
        
    } catch (error) {
        console.log(`  ❌ Error reading file: ${error.message}`);
        return false;
    }
}

function validateAll() {
    console.log('🧪 VALIDATING ALL MODERN PAGES\n');
    console.log('=' .repeat(50));
    
    const files = [
        { path: 'public/modern-login.html', type: 'html' },
        { path: 'public/modern-dashboard.html', type: 'html' },
        { path: 'public/modern-driver-portal.html', type: 'html' },
        { path: 'public/js/modern-login.js', type: 'js' },
        { path: 'public/js/modern-dashboard.js', type: 'js' },
        { path: 'public/js/modern-driver-portal.js', type: 'js' }
    ];
    
    let allPassed = true;
    
    files.forEach(file => {
        const isValid = file.type === 'html' ? validateHTML(file.path) : validateJS(file.path);
        if (!isValid) {
            allPassed = false;
        }
    });
    
    console.log('\n' + '=' .repeat(50));
    if (allPassed) {
        console.log('🎉 ALL VALIDATIONS PASSED! Your modern interface is ready!');
        console.log('\n📋 Summary:');
        console.log('✅ All HTML files have proper structure');
        console.log('✅ All JavaScript files use modern event handling');
        console.log('✅ No inline onclick handlers found');
        console.log('✅ Modern CSS is properly included');
        console.log('\n🚀 Ready to test in browser!');
    } else {
        console.log('❌ Some validations failed. Please check the issues above.');
    }
}

// Run validation
validateAll();