// Test Admin Login Email
require('dotenv').config();
const { sendAdminLoginNotification } = require('./utils/email-service');

console.log('📧 Testing Admin Login Email\n');
console.log('Configuration:');
console.log('  EMAIL_USER:', process.env.EMAIL_USER);
console.log('  EMAIL_PASS:', process.env.EMAIL_PASS ? '***' + process.env.EMAIL_PASS.slice(-4) : 'NOT SET');
console.log('  ADMIN_EMAIL:', process.env.ADMIN_EMAIL);
console.log('');

async function testAdminLoginEmail() {
    try {
        console.log('Sending admin login notification...');
        
        const result = await sendAdminLoginNotification(
            process.env.ADMIN_EMAIL,
            new Date().toLocaleString(),
            '192.168.1.100'
        );
        
        if (result.success) {
            console.log('✅ SUCCESS! Email sent to:', process.env.ADMIN_EMAIL);
            console.log('');
            console.log('📬 Check your email inbox:');
            console.log('   - Check inbox');
            console.log('   - Check spam folder');
            console.log('   - Wait 1-2 minutes for delivery');
        } else {
            console.log('❌ FAILED:', result.error);
        }
    } catch (error) {
        console.log('❌ ERROR:', error.message);
        console.log('');
        console.log('Possible issues:');
        console.log('  1. App password is incorrect');
        console.log('  2. Gmail 2-Step Verification not enabled');
        console.log('  3. Network/firewall blocking SMTP');
    }
}

testAdminLoginEmail();
