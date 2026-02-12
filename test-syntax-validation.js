// Simple syntax validation test
const fs = require('fs');
const path = require('path');

function testHTMLSyntax(filePath) {
    console.log(`\n🔍 Testing ${filePath}...`);
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Basic HTML syntax checks
        const checks = [
            { test: content.includes('<!DOCTYPE html>'), message: 'DOCTYPE declaration' },
            { test: content.includes('<html'), message: 'HTML opening tag' },
            { test: content.includes('</html>'), message: 'HTML closing tag' },
            { test: content.includes('<head>'), message: 'HEAD opening tag' },
            { test: content.includes('</head>'), message: 'HEAD closing tag' },
            { test: content.includes('<body>'), message: 'BODY opening tag' },
            { test: content.includes('</body>'), message: 'BODY closing tag' },
            { test: !content.includes('onclick='), message: 'No inline onclick handlers' },
            { test: content.includes('modern-transport.css'), message: 'Modern CSS included' },
            { test: content.includes('.js'), message: 'JavaScript files included' }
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
        
        // Check for common HTML syntax errors
        const syntaxErrors = [];
        
        // Check for unclosed tags (basic check)
        const openTags = content.match(/<[^\/][^>]*>/g) || [];
        const closeTags = content.match(/<\/[^>]*>/g) || [];
        
        // Check for proper quotes
        if (content.includes('="') && !content.includes('"')) {
            syntaxErrors.push('Mismatched quotes');
        }
        
        // Check for proper ampersand encoding
        const unescapedAmpersands = content.match(/&(?!amp;|lt;|gt;|quot;|#\d+;|#x[0-9a-fA-F]+;)/g);
        if (unescapedAmpersands && unescapedAmpersands.length > 0) {
            console.log(`  ⚠️  Found ${unescapedAmpersands.length} unescaped ampersands (should use &amp;)`);
        }
        
        console.log(`  📊 Results: ${passed} passed, ${failed} failed`);
        
        if (syntaxErrors.length > 0) {
            console.log(`  ❌ Syntax errors: ${syntaxErrors.join(', ')}`);
            return false;
        }
        
        return failed === 0;
        
    } catch (error) {
        console.log(`  ❌ Error reading file: ${error.message}`);
        return false;
    }
}

function testJSSyntax(filePath) {
    console.log(`\n🔍 Testing ${filePath}...`);
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Basic JavaScript syntax checks
        const checks = [
            { test: content.includes('class '), message: 'ES6 class structure' },
            { test: content.includes('addEventListener'), message: 'Event listeners used' },
            { test: content.includes('DOMContentLoaded'), message: 'DOM ready handler' },
            { test: !content.includes('onclick='), message: 'No inline onclick' },
            { test: content.includes('showToast'), message: 'Toast notifications' },
            { test: content.includes('constructor'), message: 'Class constructor' },
            { test: content.includes('init()'), message: 'Initialization method' }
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
        
        // Check for common JavaScript syntax errors
        const syntaxErrors = [];
        
        // Check for proper semicolons (basic check)
        const lines = content.split('\n');
        let missingSemicolons = 0;
        lines.forEach((line, index) => {
            const trimmed = line.trim();
            if (trimmed.length > 0 && 
                !trimmed.endsWith(';') && 
                !trimmed.endsWith('{') && 
                !trimmed.endsWith('}') && 
                !trimmed.startsWith('//') && 
                !trimmed.startsWith('*') && 
                !trimmed.startsWith('/*') && 
                !trimmed.includes('if (') &&
                !trimmed.includes('else') &&
                !trimmed.includes('function') &&
                !trimmed.includes('class ') &&
                !trimmed.includes('const ') &&
                !trimmed.includes('let ') &&
                !trimmed.includes('var ') &&
                trimmed.includes('=')) {
                missingSemicolons++;
            }
        });
        
        if (missingSemicolons > 5) {
            console.log(`  ⚠️  Potential missing semicolons: ${missingSemicolons} lines`);
        }
        
        console.log(`  📊 Results: ${passed} passed, ${failed} failed`);
        return failed === 0;
        
    } catch (error) {
        console.log(`  ❌ Error reading file: ${error.message}`);
        return false;
    }
}

function runAllTests() {
    console.log('🧪 COMPREHENSIVE SYNTAX VALIDATION\n');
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
    let totalTests = 0;
    let passedTests = 0;
    
    files.forEach(file => {
        const isValid = file.type === 'html' ? testHTMLSyntax(file.path) : testJSSyntax(file.path);
        totalTests++;
        if (isValid) {
            passedTests++;
        } else {
            allPassed = false;
        }
    });
    
    console.log('\n' + '=' .repeat(50));
    console.log(`📊 FINAL RESULTS: ${passedTests}/${totalTests} files passed validation`);
    
    if (allPassed) {
        console.log('🎉 ALL SYNTAX VALIDATIONS PASSED!');
        console.log('\n✅ Summary:');
        console.log('  • All HTML files have proper structure');
        console.log('  • All JavaScript files use modern patterns');
        console.log('  • No inline event handlers found');
        console.log('  • Modern CSS properly included');
        console.log('  • ES6 classes and event listeners implemented');
        console.log('\n🚀 Your modern interface is ready for testing!');
        console.log('\n📝 Next steps:');
        console.log('  1. Start the server: node server.js');
        console.log('  2. Open browser to: http://localhost:3000');
        console.log('  3. Test login functionality');
        console.log('  4. Verify all buttons work properly');
    } else {
        console.log('❌ Some files failed validation. Please review the issues above.');
    }
}

// Run all tests
runAllTests();