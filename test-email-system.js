// Test Email System
const { 
    sendAdminLoginNotification,
    sendDriverCredentials,
    sendAlcoholAlert 
} = require('./utils/email-service');

async function testEmailSystem() {
    console.log('📧 Testing Email System\n');
    console.log('=' .repeat(60));
    
    // Test 1: Admin Login Notification
    console.log('\n1️⃣ Testing Admin Login Notification...');
    try {
        const result = await sendAdminLoginNotification(
            'vrajgandhi06@gmail.com',
            new Date().toLocaleString(),
            '192.168.1.100'
        );
        if (result.success) {
            console.log('✅ Admin login notification sent successfully!');
        } else {
            console.log('❌ Failed:', result.error);
        }
    } catch (error) {
        console.log('❌ Error:', error.message);
    }
    
    // Test 2: Driver Credentials Email
    console.log('\n2️⃣ Testing Driver Credentials Email...');
    try {
        const result = await sendDriverCredentials({
            name: 'Test Driver',
            email: 'vrajgandhi06@gmail.com', // Sending to your email for testing
            driverId: 'DR999',
            password: 'TestPass123',
            phone: '1234567890'
        });
        if (result.success) {
            console.log('✅ Driver credentials email sent successfully!');
        } else {
            console.log('❌ Failed:', result.error);
        }
    } catch (error) {
        console.log('❌ Error:', error.message);
    }
    
    // Test 3: Alcohol Detection Alert
    console.log('\n3️⃣ Testing Alcohol Detection Alert...');
    try {
        const result = await sendAlcoholAlert(
            {
                name: 'Test Driver',
                email: 'vrajgandhi06@gmail.com',
                driverId: 'DR999'
            },
            {
                rawSensorValue: 1500,
                alcoholLevel: 0.15,
                timestamp: new Date()
            }
        );
        if (result.success) {
            console.log('✅ Alcohol alert email sent successfully!');
        } else {
            console.log('❌ Failed:', result.error);
        }
    } catch (error) {
        console.log('❌ Error:', error.message);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('\n📬 Check your email: vrajgandhi06@gmail.com');
    console.log('You should receive 3 test emails:');
    console.log('  1. Admin Login Notification');
    console.log('  2. Driver Credentials (Welcome Email)');
    console.log('  3. Alcohol Detection Alert');
    console.log('\n✅ Email system test complete!');
}

testEmailSystem();
