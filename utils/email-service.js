// Email Service for Driver Management System
const nodemailer = require('nodemailer');
require('dotenv').config();

// Create email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send admin login notification
async function sendAdminLoginNotification(adminEmail, loginTime, ipAddress) {
    const mailOptions = {
        from: `"Driver Management System" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: '🔐 Admin Login Notification',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2c3e50;">🔐 Admin Login Detected</h2>
                <p>An admin has logged into the Driver Management System.</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <p><strong>📧 Email:</strong> ${adminEmail}</p>
                    <p><strong>🕐 Time:</strong> ${loginTime}</p>
                    <p><strong>🌐 IP Address:</strong> ${ipAddress || 'Unknown'}</p>
                </div>
                
                <p style="color: #7f8c8d; font-size: 14px;">
                    If this wasn't you, please secure your account immediately.
                </p>
                
                <hr style="border: 1px solid #ecf0f1; margin: 20px 0;">
                <p style="color: #95a5a6; font-size: 12px;">
                    This is an automated message from Driver Management System.
                </p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Admin login notification sent');
        return { success: true };
    } catch (error) {
        console.error('❌ Email error:', error.message);
        return { success: false, error: error.message };
    }
}

// Send driver credentials email
async function sendDriverCredentials(driverData) {
    const { name, email, driverId, password, phone } = driverData;
    
    const mailOptions = {
        from: `"Driver Management System" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🚗 Welcome to Driver Management System - Your Login Credentials',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
                    <h1 style="color: white; margin: 0;">🚗 Welcome ${name}!</h1>
                </div>
                
                <div style="padding: 30px; background: #f8f9fa;">
                    <p style="font-size: 16px;">You have been registered as a driver in our system.</p>
                    
                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #667eea;">
                        <h3 style="color: #2c3e50; margin-top: 0;">📋 Your Login Credentials</h3>
                        <p><strong>Driver ID:</strong> ${driverId}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Password:</strong> <code style="background: #ecf0f1; padding: 5px 10px; border-radius: 5px;">${password}</code></p>
                        <p><strong>Phone:</strong> ${phone}</p>
                    </div>
                    
                    <div style="background: #fff3cd; padding: 15px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #ffc107;">
                        <p style="margin: 0;"><strong>⚠️ Important:</strong> Please change your password after first login for security.</p>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000/modern-driver-portal.html" 
                           style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                            🔐 Login to Driver Portal
                        </a>
                    </div>
                    
                    <div style="background: #e8f5e9; padding: 15px; border-radius: 10px; margin: 20px 0;">
                        <h4 style="color: #2e7d32; margin-top: 0;">📱 System Features:</h4>
                        <ul style="color: #2e7d32;">
                            <li>View your alcohol test history</li>
                            <li>Check vehicle assignment</li>
                            <li>Monitor your driving status</li>
                            <li>Real-time notifications</li>
                        </ul>
                    </div>
                </div>
                
                <div style="background: #2c3e50; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
                    <p style="color: white; margin: 0; font-size: 14px;">
                        Need help? Contact admin at ${process.env.ADMIN_EMAIL}
                    </p>
                    <p style="color: #95a5a6; margin: 10px 0 0 0; font-size: 12px;">
                        Driver Management System © 2026
                    </p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Credentials sent to ${email}`);
        
        // Also notify admin
        await sendAdminNotification('New Driver Added', `
            <p>A new driver has been added to the system:</p>
            <ul>
                <li><strong>Name:</strong> ${name}</li>
                <li><strong>Driver ID:</strong> ${driverId}</li>
                <li><strong>Email:</strong> ${email}</li>
                <li><strong>Phone:</strong> ${phone}</li>
            </ul>
            <p>Login credentials have been sent to the driver's email.</p>
        `);
        
        return { success: true };
    } catch (error) {
        console.error('❌ Email error:', error.message);
        return { success: false, error: error.message };
    }
}

// Send admin notification (general purpose)
async function sendAdminNotification(subject, htmlContent) {
    const mailOptions = {
        from: `"Driver Management System" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: `🚨 ${subject}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2c3e50;">${subject}</h2>
                ${htmlContent}
                <hr style="border: 1px solid #ecf0f1; margin: 20px 0;">
                <p style="color: #95a5a6; font-size: 12px;">
                    This is an automated notification from Driver Management System.
                </p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Admin notification sent');
        return { success: true };
    } catch (error) {
        console.error('❌ Email error:', error.message);
        return { success: false, error: error.message };
    }
}

// Send alcohol detection alert
async function sendAlcoholAlert(driverData, testData) {
    const { name, email, driverId } = driverData;
    const { rawSensorValue, alcoholLevel, timestamp } = testData;
    
    // Send to admin
    await sendAdminNotification('🚨 Alcohol Detection Alert', `
        <div style="background: #ffebee; padding: 20px; border-radius: 10px; border-left: 4px solid #f44336;">
            <h3 style="color: #c62828; margin-top: 0;">Alcohol Detected!</h3>
            <p><strong>Driver:</strong> ${name} (${driverId})</p>
            <p><strong>Raw Sensor Value:</strong> ${rawSensorValue}</p>
            <p><strong>Alcohol Level:</strong> ${(alcoholLevel * 100).toFixed(3)}% BAC</p>
            <p><strong>Time:</strong> ${new Date(timestamp).toLocaleString()}</p>
            <p><strong>Action:</strong> Engine has been LOCKED</p>
        </div>
        <p>Immediate attention required. Driver cannot operate the vehicle until cleared.</p>
    `);
    
    // Send to driver
    const driverMailOptions = {
        from: `"Driver Management System" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🚨 Alcohol Detection - Engine Locked',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: #f44336; padding: 30px; border-radius: 10px 10px 0 0;">
                    <h1 style="color: white; margin: 0;">🚨 Alcohol Detected</h1>
                </div>
                
                <div style="padding: 30px; background: #ffebee;">
                    <p style="font-size: 16px; color: #c62828;"><strong>Your vehicle engine has been locked.</strong></p>
                    
                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #2c3e50; margin-top: 0;">Test Results:</h3>
                        <p><strong>Raw Sensor Value:</strong> ${rawSensorValue}</p>
                        <p><strong>Alcohol Level:</strong> ${(alcoholLevel * 100).toFixed(3)}% BAC</p>
                        <p><strong>Time:</strong> ${new Date(timestamp).toLocaleString()}</p>
                        <p><strong>Status:</strong> <span style="color: #f44336;">FAILED</span></p>
                    </div>
                    
                    <div style="background: #fff3cd; padding: 15px; border-radius: 10px; margin: 20px 0;">
                        <p style="margin: 0;"><strong>⚠️ Important:</strong> You cannot operate the vehicle until the system detects fresh air and admin approval.</p>
                    </div>
                    
                    <p>Please contact your supervisor or wait for the alcohol to clear from your system.</p>
                </div>
                
                <div style="background: #2c3e50; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
                    <p style="color: white; margin: 0; font-size: 14px;">
                        Contact admin: ${process.env.ADMIN_EMAIL}
                    </p>
                </div>
            </div>
        `
    };
    
    try {
        await transporter.sendMail(driverMailOptions);
        console.log(`✅ Alcohol alert sent to driver ${email}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Email error:', error.message);
        return { success: false, error: error.message };
    }
}

module.exports = {
    sendAdminLoginNotification,
    sendDriverCredentials,
    sendAdminNotification,
    sendAlcoholAlert
};
