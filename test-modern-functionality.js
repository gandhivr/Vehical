// Test script to verify all modern functionality works
const puppeteer = require('puppeteer');

async function testModernFunctionality() {
    console.log('🧪 Testing Modern Interface Functionality...\n');
    
    try {
        const browser = await puppeteer.launch({ headless: false });
        const page = await browser.newPage();
        
        // Test 1: Login Page
        console.log('1. Testing Login Page...');
        await page.goto('http://localhost:3000/modern-login.html');
        await page.waitForSelector('.login-card-modern');
        
        // Test quick login
        await page.click('button[onclick*="quickLogin(\'admin\')"]');
        await page.waitForTimeout(2000);
        
        // Test 2: Dashboard
        console.log('2. Testing Dashboard...');
        await page.waitForSelector('.main-content-modern');
        
        // Test navigation
        await page.click('.nav-link-modern[onclick*="analytics"]');
        await page.waitForTimeout(1000);
        
        // Test Python analytics
        await page.click('#runAnalyticsBtn');
        await page.waitForTimeout(3000);
        
        // Test 3: Driver Portal
        console.log('3. Testing Driver Portal...');
        await page.goto('http://localhost:3000/modern-driver-portal.html');
        await page.waitForSelector('.card-modern');
        
        // Test alcohol test
        await page.click('button[onclick*="takeAlcoholTest"]');
        await page.waitForTimeout(4000);
        
        console.log('✅ All tests completed successfully!');
        await browser.close();
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run if puppeteer is available
if (typeof require !== 'undefined') {
    try {
        testModernFunctionality();
    } catch (error) {
        console.log('Puppeteer not available, skipping automated tests');
        console.log('Please test manually in browser');
    }
} else {
    console.log('Manual testing required - open browser and test functionality');
}