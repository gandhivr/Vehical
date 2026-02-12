# Email System - Complete Setup

## ✅ Email System Configured!

Your email system is now fully integrated with:
- **Email:** vrajgandhi06@gmail.com
- **App Password:** stgw bast zoui ksnx

## Features Implemented

### 1. Admin Login Notification
**When:** Admin logs into the system
**Sent to:** vrajgandhi06@gmail.com
**Contains:**
- Login time
- IP address
- Security alert

### 2. Driver Registration Email
**When:** Admin adds a new driver
**Sent to:** Driver's email address
**Contains:**
- Welcome message
- Driver ID
- Login credentials (email & password)
- Link to driver portal
- System features overview

**Also sends notification to admin about new driver**

### 3. Alcohol Detection Alert
**When:** ESP32 detects alcohol (raw ≥ 1000)
**Sent to:** 
- Admin email (vrajgandhi06@gmail.com)
- Driver's email

**Contains:**
- Alert notification
- Raw sensor value
- Alcohol level (BAC %)
- Timestamp
- Engine lock status

## Test the Email System

Run this command to send test emails:
```bash
node test-email-system.js
```

This will send 3 test emails to vrajgandhi06@gmail.com:
1. Admin login notification
2. Driver credentials (sample)
3. Alcohol detection alert (sample)

## How It Works

### Admin Login Flow:
```
1. Admin enters credentials
2. System validates login
3. Email sent to admin automatically
4. Admin receives notification
```

### Add Driver Flow:
```
1. Admin fills driver form
2. System creates driver account
3. Generates temporary password
4. Email sent to driver with credentials
5. Email sent to admin (confirmation)
6. Driver receives welcome email
```

### Alcohol Detection Flow:
```
1. ESP32 detects alcohol (raw ≥ 1000)
2. System locks engine
3. Email sent to admin (alert)
4. Email sent to driver (notification)
5. Both receive instant alerts
```

## Email Templates

### Admin Login Email:
```
Subject: 🔐 Admin Login Notification
Content:
- Login time
- IP address
- Security message
```

### Driver Credentials Email:
```
Subject: 🚗 Welcome to Driver Management System
Content:
- Welcome message
- Driver ID
- Email
- Password
- Login link
- System features
```

### Alcohol Alert Email:
```
Subject: 🚨 Alcohol Detection Alert
Content:
- Driver name & ID
- Raw sensor value
- Alcohol level
- Timestamp
- Engine status
- Action required
```

## Configuration Files

### .env (Updated)
```
EMAIL_USER=vrajgandhi06@gmail.com
EMAIL_PASS=stgw bast zoui ksnx
ADMIN_EMAIL=vrajgandhi06@gmail.com
```

### Files Modified:
- `utils/email-service.js` - Email service functions
- `routes/auth.js` - Admin login notification
- `routes/drivers.js` - Driver registration email
- `routes/smart-sensors.js` - Alcohol detection alert

## Testing

### Test Admin Login:
1. Go to http://localhost:3000
2. Login with admin credentials
3. Check email for login notification

### Test Driver Registration:
1. Login as admin
2. Add a new driver with your email
3. Check email for credentials

### Test Alcohol Alert:
1. Make sure ESP32 is connected
2. Expose sensor to alcohol
3. Wait for raw value ≥ 1000
4. Check email for alert

## Troubleshooting

### Email not sending?

**Check 1: Gmail App Password**
- Make sure "stgw bast zoui ksnx" is correct
- No spaces in password

**Check 2: Gmail Settings**
- 2-Step Verification must be enabled
- App Password must be generated

**Check 3: Server Logs**
Look for:
```
✅ Admin login notification sent
✅ Credentials sent to email@example.com
✅ Alcohol alert sent to driver
```

Or errors:
```
❌ Email error: Invalid login
❌ Email error: Connection timeout
```

### Email goes to spam?

- Check spam folder
- Mark as "Not Spam"
- Add vrajgandhi06@gmail.com to contacts

## Email Service Functions

```javascript
// Send admin login notification
sendAdminLoginNotification(email, time, ip)

// Send driver credentials
sendDriverCredentials({
  name, email, driverId, password, phone
})

// Send alcohol alert
sendAlcoholAlert(driverData, testData)

// Send general admin notification
sendAdminNotification(subject, htmlContent)
```

## Summary

✅ **Email system is fully configured and ready!**

**What happens automatically:**
1. Admin login → Email to admin
2. Add driver → Email to driver + admin
3. Alcohol detected → Email to driver + admin

**No manual intervention needed - all emails send automatically!**

Run `node test-email-system.js` to verify everything works! 📧
