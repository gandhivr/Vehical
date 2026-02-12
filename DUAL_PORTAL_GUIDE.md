# 🚗 Dual Portal System - Admin & Driver Access

## 🎯 Overview

The IoT Driver Management System now supports **two distinct user interfaces**:

### 🔧 **Admin Portal** (`/index.html`)
- **Full system control** - manage all drivers, vehicles, and system settings
- **Analytics dashboard** - view system-wide statistics and reports
- **Real-time monitoring** - track all vehicles and drivers simultaneously
- **Alert management** - handle system alerts and notifications
- **User management** - add/edit/remove drivers and vehicles

### 👤 **Driver Portal** (`/driver-portal.html`)
- **Personal dashboard** - view individual driver status and information
- **Test history** - see personal alcohol test results and trends
- **Vehicle info** - check assigned vehicle status and location
- **Personal alerts** - view alerts specific to the driver
- **Profile management** - view personal information and license details

## 🚀 How to Access

### 1. **Start the Server**
```bash
npm start
```

### 2. **Visit the Login Page**
Navigate to: `http://localhost:3000`

You'll see two options:

#### **Admin Access**
- Click "Access Admin Dashboard"
- Full system management interface
- No authentication required (demo mode)

#### **Driver Access**
- Select a driver from the dropdown
- Click "Access Driver Portal"
- Personal driver interface with individual data

## 📱 Features Comparison

| Feature | Admin Portal | Driver Portal |
|---------|-------------|---------------|
| View All Drivers | ✅ | ❌ |
| Add/Edit Drivers | ✅ | ❌ |
| System Analytics | ✅ | ❌ |
| Vehicle Management | ✅ | ❌ |
| Personal Status | ❌ | ✅ |
| Personal Test History | ❌ | ✅ |
| Personal Alerts | ❌ | ✅ |
| Profile View | ❌ | ✅ |

## 🔗 Direct URLs

- **Login Page**: `http://localhost:3000/`
- **Admin Portal**: `http://localhost:3000/index.html`
- **Driver Portal**: `http://localhost:3000/driver-portal.html?driverId=DR001`

## 🎨 Driver Portal Features

### **Status Dashboard**
- Current driver status (SAFE/WARNING/DRUNK/FIRED)
- Assigned vehicle information
- Total test count
- Violation count

### **Test History**
- Recent alcohol test results
- BAC levels and timestamps
- Pass/Warning/Fail indicators
- Color-coded results

### **Vehicle Information**
- Assigned vehicle details
- Engine status (locked/unlocked)
- GPS location (if available)
- Vehicle model and ID

### **Personal Alerts**
- Driver-specific notifications
- Alcohol detection alerts
- Engine lock notifications
- Warning messages

### **Profile Information**
- Driver ID and name
- Contact information
- License number
- Employment status

## 🔄 Real-time Updates

Both portals support **real-time updates** via WebSocket connections:
- Status changes are reflected immediately
- New alerts appear in real-time
- Test results update automatically
- Vehicle status changes are live

## 🛠️ Technical Implementation

### **Files Added:**
- `public/driver-portal.html` - Driver interface HTML
- `public/js/driver-portal.js` - Driver portal JavaScript
- Updated `public/login.html` - Role-based login page

### **API Endpoints Used:**
- `GET /api/drivers` - Driver data
- `GET /api/vehicles` - Vehicle information
- `GET /api/alerts` - Alert notifications
- WebSocket events for real-time updates

## 🎯 Use Cases

### **For Transport Companies:**
- **Managers** use Admin Portal for fleet oversight
- **Drivers** use Driver Portal for personal monitoring
- **HR/Safety Teams** use Admin Portal for compliance tracking

### **For Individual Drivers:**
- Check personal status before shifts
- Review test history and performance
- Monitor vehicle assignment
- Stay informed about personal alerts

## 🔐 Security Notes

- **Demo Mode**: No authentication required for testing
- **Production**: Implement proper authentication for both portals
- **Role-based Access**: Admin vs Driver permissions
- **Data Privacy**: Drivers only see their own data

## 📊 Sample Data

The system includes sample drivers you can test with:
- **John Smith** (DR001) - Safe status
- **Sarah Johnson** (DR002) - Drunk status  
- **Mike Wilson** (DR003) - Warning status
- **Emily Davis** (DR004) - Safe status
- **Robert Brown** (DR005) - Fired status

Try logging in as different drivers to see how the portal adapts to their individual status and data!