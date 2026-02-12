# ESP32 Live Data System - Complete Guide

## 🎯 Overview
Your system has **LIVE ESP32 integration** that continuously monitors alcohol levels and automatically controls the engine.

---

## 📡 ESP32 Arduino Code (LIVE DATA SOURCE)

### **Active File:** `arduino/vraj_smart_alcohol_monitor.ino`

**This is the code currently working with live ESP32 data!**

### Key Features:
- ✅ **Continuous monitoring** every 3 seconds
- ✅ **Auto-lock** when raw sensor ≥ 1000
- ✅ **Auto-unlock** when raw sensor ≤ 500
- ✅ **No firing system** - driver stays active
- ✅ **Real-time WiFi transmission** to server
- ✅ **Admin notifications** for all incidents

### Configuration:
```cpp
// WiFi Settings
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";
const char* serverURL = "http://10.27.132.121:3000";

// Sensor Settings
#define MQ3_PIN 34              // MQ-3 sensor on GPIO34
const int ALCOHOL_THRESHOLD = 1000;    // Lock at raw ≥ 1000
const int FRESH_AIR_THRESHOLD = 500;   // Unlock at raw ≤ 500
const int MEASUREMENT_INTERVAL = 3000; // 3 seconds
```

### How It Works:
1. **Reads MQ-3 sensor** on GPIO34 every 3 seconds
2. **Averages 5 readings** for accuracy
3. **Sends data to server** via WiFi POST request
4. **Receives engine action** from server (LOCKED/UNLOCKED)
5. **Blinks LED** to indicate status
6. **Continues monitoring** - never stops

### Data Sent to Server:
```json
{
  "vehicleId": "VH001",
  "driverId": "DR001",
  "alcoholLevel": 0.123,
  "rawSensorValue": 1234,
  "heartRate": 0,
  "temperature": 0,
  "timestamp": 12345,
  "smartDetection": true
}
```

---

## 🖥️ Server-Side Code (LIVE DATA PROCESSING)

### **Active Route:** `routes/smart-sensors.js`

**This route processes live ESP32 data!**

### Endpoint: `POST /api/smart-sensors/smart-data`

### Smart Detection Logic:
```javascript
// THRESHOLDS
const ALCOHOL_THRESHOLD = 1000;     // Raw sensor value
const FRESH_AIR_THRESHOLD = 500;    // Fresh air value

// LOGIC
if (rawSensorValue >= 1000) {
  // 🔒 LOCK ENGINE - Alcohol detected
  engineAction = 'LOCKED';
  driverStatus = 'DRUNK_DETECTED';
  // Create admin alert
  
} else if (rawSensorValue <= 500) {
  // 🔓 UNLOCK ENGINE - Fresh air detected
  engineAction = 'UNLOCKED';
  driverStatus = 'SAFE';
  // Create unlock notification
  
} else {
  // ⚠️ MAINTAIN CURRENT STATE - Intermediate level
  engineAction = vehicle.engineStatus; // Keep current
  driverStatus = (rawSensorValue > 700) ? 'WARNING' : 'SAFE';
}
```

### What It Does:
1. ✅ Receives ESP32 data
2. ✅ Applies smart detection logic
3. ✅ Updates driver status (NEVER fires driver)
4. ✅ Updates vehicle engine status
5. ✅ Saves alcohol test record
6. ✅ Creates admin alerts
7. ✅ Emits real-time Socket.IO events
8. ✅ Returns engine action to ESP32

### Real-Time Events Emitted:
```javascript
// Admin Alert Event
io.emit('admin-alert', {
  type: 'ALCOHOL_DETECTED' or 'FRESH_AIR_DETECTED',
  message: '🚨 ALCOHOL DETECTED: Driver DR001...',
  driverId: 'DR001',
  vehicleId: 'VH001',
  rawSensorValue: 1234,
  alcoholLevel: 0.123,
  engineAction: 'LOCKED',
  timestamp: new Date()
});

// Sensor Update Event
io.emit('sensor-update', {
  driverId: 'DR001',
  vehicleId: 'VH001',
  rawSensorValue: 1234,
  alcoholLevel: 0.123,
  result: 'FAIL',
  engineAction: 'LOCKED',
  driverStatus: 'DRUNK_DETECTED',
  timestamp: new Date()
});
```

---

## 🌐 Dashboard Display (LIVE DATA VISUALIZATION)

### **Active Files:**
- `public/modern-dashboard.html` - Dashboard UI
- `public/js/modern-dashboard.js` - Dashboard logic
- `public/esp32-live.html` - Dedicated ESP32 view

### Modern Dashboard Features:

#### 1. **ESP32 Live Monitor Section**
Located in the main dashboard with real-time updates:
```html
<div class="card-modern">
  <h5>ESP32 Alcohol Monitor - Live Data</h5>
  <div id="esp32Status">
    <div id="esp32RawValue">Loading...</div>
    <div id="esp32AlcoholLevel">Loading...</div>
    <div id="esp32EngineStatus">Loading...</div>
    <div id="esp32LastUpdate">Loading...</div>
  </div>
</div>
```

#### 2. **Real-Time Socket.IO Updates**
```javascript
// In modern-dashboard.js
this.socket.on('sensor-update', (data) => {
  this.handleRealtimeUpdate(data);
});

handleRealtimeUpdate(data) {
  if (data.driverId === 'DR001') {
    // Update ESP32 display
    // Show toast notification
    // Refresh fleet data
  }
}
```

#### 3. **Auto-Refresh Every 30 Seconds**
```javascript
// Automatic data refresh
setInterval(() => this.loadDashboardData(), 30000);
```

### ESP32 Live Page (`/esp32-live.html`):
- **Dedicated full-screen view** for ESP32 data
- **Auto-refreshes every 3 seconds**
- **Shows recent test history**
- **Live data stream display**
- **Color-coded status indicators**

---

## 🔄 Complete Data Flow

```
┌─────────────────┐
│   ESP32 Device  │
│   (MQ-3 Sensor) │
└────────┬────────┘
         │ Every 3 seconds
         │ WiFi POST
         ▼
┌─────────────────────────────┐
│  Server: /api/smart-sensors │
│  Route: smart-sensors.js    │
└────────┬────────────────────┘
         │
         ├─► Update Driver (MongoDB)
         ├─► Update Vehicle (MongoDB)
         ├─► Save Test Record (MongoDB)
         ├─► Create Alert (MongoDB)
         ├─► Emit Socket.IO events
         │
         ▼
┌─────────────────────────────┐
│  Dashboard (Browser)        │
│  - modern-dashboard.html    │
│  - esp32-live.html          │
└─────────────────────────────┘
         │
         ├─► Real-time updates via Socket.IO
         ├─► Auto-refresh every 30s
         └─► Manual refresh button
```

---

## 🚀 How to Use Live ESP32 System

### 1. **Upload Arduino Code to ESP32**
```bash
# Open Arduino IDE
# Load: arduino/vraj_smart_alcohol_monitor.ino
# Select Board: ESP32 Dev Module
# Select Port: Your ESP32 COM port
# Click Upload
```

### 2. **Start the Server**
```bash
node server.js
```

### 3. **View Live Data**

**Option A: Main Dashboard**
- Go to: `http://localhost:3000`
- Login as admin
- See ESP32 section on dashboard

**Option B: Dedicated ESP32 View**
- Go to: `http://localhost:3000/esp32-live.html`
- Full-screen live data view
- Auto-refreshes every 3 seconds

### 4. **Monitor Serial Output**
Open Arduino Serial Monitor (115200 baud) to see:
```
🧠 Smart Alcohol Detection...
📊 Raw Sensor Value: 1234
🍺 Calculated BAC: 0.123%
🚨 ALCOHOL DETECTED: Raw 1234 ≥ 1000 (THRESHOLD)
🔒 ENGINE WILL BE LOCKED!
📤 Sending to Smart Detection System...
✅ Smart Response (200): {"success":true,"engineAction":"LOCKED"}
```

---

## 📊 Database Collections Updated

### 1. **drivers** Collection
```javascript
{
  driverId: "DR001",
  status: "DRUNK_DETECTED" or "SAFE",
  isActive: true,  // Always true - never fired
  isFired: false,  // Always false
  lastAlcoholTest: Date,
  lastTestResult: "PASS" or "FAIL"
}
```

### 2. **vehicles** Collection
```javascript
{
  vehicleId: "VH001",
  engineStatus: "LOCKED" or "UNLOCKED",
  isLocked: true or false,
  lockReason: "Alcohol detected" or null,
  lastLockTime: Date
}
```

### 3. **alcoholtests** Collection
```javascript
{
  driverId: "DR001",
  vehicleId: "VH001",
  alcoholLevel: 0.123,
  rawSensorValue: 1234,
  result: "PASS" or "FAIL",
  engineAction: "LOCKED" or "UNLOCKED",
  timestamp: Date
}
```

### 4. **alerts** Collection
```javascript
{
  type: "ALCOHOL_DETECTED" or "FRESH_AIR_DETECTED",
  severity: "HIGH" or "MEDIUM",
  message: "🚨 ALCOHOL DETECTED: Driver DR001...",
  timestamp: Date,
  isResolved: false or true
}
```

---

## 🎛️ Admin Controls (Live System)

### Quick Admin Actions (Dashboard):
- **Activate Driver** - Manually activate DR001
- **Unlock Vehicle** - Emergency unlock VH001
- **Clear Attempts** - Reset drunk attempt counter
- **Full Reset** - Complete system reset

### Emergency Unlock:
```javascript
// POST /api/admin/emergency-unlock
// Immediately unlocks engine regardless of sensor reading
```

---

## 🔍 Testing the Live System

### Test 1: Fresh Air (Should Unlock)
1. Blow fresh air on MQ-3 sensor
2. Wait 3 seconds for ESP32 to send data
3. Check dashboard - should show "UNLOCKED"
4. Serial monitor shows: "🌬️ FRESH AIR DETECTED"

### Test 2: Alcohol Detection (Should Lock)
1. Expose sensor to alcohol vapor
2. Wait 3 seconds for ESP32 to send data
3. Check dashboard - should show "LOCKED"
4. Serial monitor shows: "🚨 ALCOHOL DETECTED"
5. Admin alert appears on dashboard

### Test 3: Real-Time Updates
1. Open dashboard in browser
2. Watch ESP32 section update automatically
3. No page refresh needed
4. Socket.IO provides instant updates

---

## 📝 Summary

**✅ LIVE ESP32 CODE:**
- `arduino/vraj_smart_alcohol_monitor.ino` - Sends data every 3 seconds

**✅ LIVE SERVER CODE:**
- `routes/smart-sensors.js` - Processes ESP32 data
- `server.js` - Socket.IO for real-time updates

**✅ LIVE DASHBOARD CODE:**
- `public/modern-dashboard.html` - Main dashboard with ESP32 section
- `public/js/modern-dashboard.js` - Real-time update handlers
- `public/esp32-live.html` - Dedicated ESP32 view

**✅ LIVE DATABASE:**
- MongoDB stores all test records
- Real-time queries for dashboard display

**🎯 RESULT:** Complete end-to-end live data system from ESP32 sensor to web dashboard!
