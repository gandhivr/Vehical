# 🍺 Simple Alcohol Sensor Setup Guide

## Overview
This guide shows you how to connect just an MQ-3 alcohol sensor to ESP32 and send data to your web dashboard.

## 🔧 Hardware Required
- **ESP32 Development Board**
- **MQ-3 Alcohol Sensor**
- **Breadboard**
- **3 Jumper Wires**
- **USB Cable**

## 📐 Simple Wiring Diagram

```
ESP32          MQ-3 Sensor
=========================
3.3V    -----> VCC (Red wire)
GND     -----> GND (Black wire)  
GPIO36  -----> A0  (Yellow wire)
```

### Visual Wiring:
```
    ESP32                    MQ-3 Sensor
   ┌─────┐                  ┌───────────┐
   │ 3.3V├──────────────────┤ VCC       │
   │     │                  │           │
   │ GND ├──────────────────┤ GND       │
   │     │                  │           │
   │GPIO36├─────────────────┤ A0        │
   └─────┘                  └───────────┘
```

## 💻 Arduino IDE Setup

### 1. Install ESP32 Support:
- Open Arduino IDE
- Go to **File → Preferences**
- Add: `https://dl.espressif.com/dl/package_esp32_index.json`
- Go to **Tools → Board → Boards Manager**
- Search "ESP32" and install

### 2. Install Required Library:
- Go to **Tools → Manage Libraries**
- Search and install: **ArduinoJson** by Benoit Blanchon

## 🌐 Configuration Steps

### 1. Update WiFi Settings:
Open `arduino/simple_alcohol_monitor.ino` and change:

```cpp
// WiFi credentials - CHANGE THESE
const char* ssid = "YOUR_WIFI_NETWORK_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// Server configuration - CHANGE THIS IP
const char* serverURL = "http://10.27.132.121:3000";
```

### 2. Upload Code:
1. Connect ESP32 via USB
2. Select **Board**: "ESP32 Dev Module"
3. Select correct **COM Port**
4. Click **Upload**
5. Open **Serial Monitor** (115200 baud)

## 📊 Expected Serial Output

```
Connecting to WiFi....
✅ WiFi Connected!
📡 IP address: 192.168.1.XXX
🌐 Server URL: http://10.27.132.121:3000

=================================
🍺 Alcohol Monitor Initialized
=================================
Press BOOT button for manual test
Automatic readings every 5 seconds

🧪 Reading alcohol sensor...
📊 Sampling: 1234, 1245, 1256, 1234, 1267, 1245, 1234, 1256, 1245, 1234
📈 Average reading: 1245
⚡ Voltage: 1.01V
🍺 Alcohol Level: 0.305% BAC
🚨 ALERT: Alcohol detected above threshold!
📤 Sending data to server...
📋 Payload: {"vehicleId":"VH001","driverId":"DR001","alcoholLevel":0.305}
✅ Server Response (200): {"success":true,"result":"FAIL","engineAction":"LOCKED"}
🎉 Data successfully sent to dashboard!
🔒 Engine would be LOCKED due to alcohol detection
─────────────────────────────────
```

## 🧪 Testing the Sensor

### Method 1: Breath Test
1. **Warm up sensor** for 2-3 minutes after power on
2. **Breathe gently** on the sensor (don't blow hard)
3. **Watch Serial Monitor** for readings
4. **Check dashboard** for real-time updates

### Method 2: Alcohol-Based Hand Sanitizer
1. Put small amount of hand sanitizer on tissue
2. **Hold near sensor** (don't touch directly)
3. **Should trigger high readings**
4. **Dashboard should show alert**

### Method 3: Manual Button Test
- **Press BOOT button** on ESP32 for instant reading
- Useful for testing without waiting 5 seconds

## 🌐 Dashboard Integration

### How Data Flows:
```
MQ-3 Sensor → ESP32 → WiFi → Your Server → MongoDB → Web Dashboard
```

### What You'll See on Dashboard:
1. **Real-time readings** every 5 seconds
2. **Driver status updates** (SAFE/WARNING/DRUNK)
3. **Engine control** (LOCKED/UNLOCKED)
4. **Alert notifications** when alcohol detected
5. **Historical charts** of alcohol levels

### API Endpoint:
ESP32 sends data to: `POST /api/sensors/data`

### Data Format:
```json
{
  "vehicleId": "VH001",
  "driverId": "DR001", 
  "alcoholLevel": 0.12,
  "heartRate": 0,
  "temperature": 0,
  "timestamp": 1234567890
}
```

## 🔧 Troubleshooting

### Sensor Not Working:
- **Check wiring** - ensure 3.3V, GND, and A0 connections
- **Wait for warm-up** - MQ-3 needs 2-3 minutes to stabilize
- **Check power** - use 3.3V, not 5V
- **Serial Monitor** should show changing values when you breathe on sensor

### WiFi Connection Issues:
- **Check credentials** - SSID and password must be exact
- **Use 2.4GHz network** - ESP32 doesn't support 5GHz
- **Move closer to router** during testing
- **Check network allows device connections**

### Server Connection Issues:
- **Verify IP address** - use `ipconfig` to get your computer's IP
- **Check firewall** - Windows may block port 3000
- **Ensure server running** - `npm start` should be active
- **Test from browser** - try `http://YOUR_IP:3000` from phone

### No Data on Dashboard:
- **Check Serial Monitor** for HTTP response codes
- **Verify driver/vehicle IDs** exist in database
- **Check browser console** for JavaScript errors
- **Refresh dashboard** after sensor readings

## 📈 Calibration Tips

### Adjusting Sensitivity:
The sensor reading conversion is in this function:
```cpp
float bac = (voltage - 0.4) * 0.5; // Adjust these values
```

- **Increase 0.5** to make sensor more sensitive
- **Decrease 0.5** to make sensor less sensitive  
- **Adjust 0.4** to change baseline offset

### Finding Your Baseline:
1. **Clean air reading** - note voltage in fresh air
2. **Alcohol reading** - note voltage when alcohol detected
3. **Adjust formula** based on your sensor's response

## 🎯 Expected Results

Once working, you should see:
- **Automatic readings** every 5 seconds
- **Dashboard updates** in real-time
- **Engine lock simulation** when alcohol detected
- **Alert notifications** in dashboard
- **Historical data** stored in database

## 🚀 Next Steps

1. **Test thoroughly** with different alcohol sources
2. **Calibrate sensor** for accurate readings
3. **Add more sensors** (heart rate, temperature)
4. **Add physical relay** for actual engine control
5. **Implement driver identification** (RFID/keypad)

Your simple alcohol monitoring system is now connected to your web dashboard!