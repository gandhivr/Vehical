# 🔌 ESP32 to Web Dashboard Connection Guide

## Overview
This guide shows you how to connect your ESP32 hardware to your IoT Driver Management web dashboard for real-time monitoring.

## 📋 Prerequisites

### Hardware Required:
- **ESP32 Development Board**
- **MQ-3 Alcohol Sensor**
- **MAX30102 Heart Rate Sensor**
- **DS18B20 Temperature Sensor**
- **5V Relay Module** (for engine control)
- **LEDs** (Red, Yellow, Green)
- **Buzzer**
- **Push Button**
- **Breadboard and Jumper Wires**

### Software Required:
- **Arduino IDE** (with ESP32 board support)
- **Required Libraries** (install via Arduino Library Manager)

## 🔧 Step 1: Hardware Wiring

### ESP32 Pin Connections:
```
Component          ESP32 Pin    Notes
=====================================
MQ-3 Sensor:
- VCC              3.3V         Power
- GND              GND          Ground
- A0               GPIO36       Analog input

MAX30102 Sensor:
- VCC              3.3V         Power
- GND              GND          Ground
- SDA              GPIO21       I2C Data
- SCL              GPIO22       I2C Clock

DS18B20 Sensor:
- VCC              3.3V         Power
- GND              GND          Ground
- Data             GPIO4        Digital data

Relay Module:
- VCC              5V           Power (use VIN pin)
- GND              GND          Ground
- IN               GPIO2        Control signal

Status LEDs:
- Green LED        GPIO18       Safe status
- Yellow LED       GPIO19       Warning status
- Red LED          GPIO21       Danger status
- All LEDs need 220Ω resistors to GND

Buzzer:
- Positive         GPIO5        Audio alerts
- Negative         GND          Ground

Test Button:
- One side         GPIO22       Manual test trigger
- Other side       GND          Ground (with pull-up)
```

## 💻 Step 2: Arduino IDE Setup

### Install ESP32 Board Support:
1. Open Arduino IDE
2. Go to **File → Preferences**
3. Add this URL to "Additional Board Manager URLs":
   ```
   https://dl.espressif.com/dl/package_esp32_index.json
   ```
4. Go to **Tools → Board → Boards Manager**
5. Search for "ESP32" and install

### Install Required Libraries:
Go to **Tools → Manage Libraries** and install:
- `ArduinoJson` by Benoit Blanchon
- `WebSocketsClient` by Markus Sattler
- `MAX30105lib` by SparkFun
- `OneWire` by Jim Studt
- `DallasTemperature` by Miles Burton

## 🌐 Step 3: Configure Network Settings

### Find Your Computer's IP Address:
1. Open Command Prompt
2. Run: `ipconfig`
3. Note your IPv4 address (e.g., 192.168.1.100)

### Update Arduino Code:
Open `arduino/driver_monitoring_system.ino` and update these lines:

```cpp
// WiFi credentials - CHANGE THESE
const char* ssid = "YOUR_WIFI_NETWORK_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// Server configuration - CHANGE THIS IP
const char* serverURL = "http://192.168.1.100:3000"; // Your computer's IP
const char* websocketHost = "192.168.1.100";         // Your computer's IP
```

### Important Network Requirements:
- ESP32 and your computer must be on the **same WiFi network**
- Use **2.4GHz WiFi** (ESP32 doesn't support 5GHz)
- Make sure your firewall allows connections on port 3000

## 🚀 Step 4: Upload and Test

### Upload Code to ESP32:
1. Connect ESP32 to computer via USB
2. Select **Board**: "ESP32 Dev Module"
3. Select correct **COM Port**
4. Click **Upload** button
5. Open **Serial Monitor** (115200 baud rate)

### Expected Serial Output:
```
Driver Monitoring System Initialized
Connecting to WiFi....
Connected! IP address: 192.168.1.XXX
WebSocket Connected to: ws://192.168.1.100:3000
=== Starting Measurements ===
Alcohol: 0.020% BAC
Heart Rate: 72 BPM
Temperature: 36.50°C
Server Response: {"success":true,"engineAction":"UNLOCKED"}
```

## 🔄 Step 5: Real-Time Dashboard Integration

### How It Works:
1. **ESP32 reads sensors** every 5 seconds
2. **Sends data via HTTP POST** to `/api/sensors/data`
3. **Receives engine control commands** from server
4. **WebSocket connection** for real-time updates
5. **Dashboard updates automatically** with new data

### API Endpoint:
Your ESP32 sends data to:
```
POST http://YOUR_IP:3000/api/sensors/data
```

### Data Format:
```json
{
  "vehicleId": "VH001",
  "driverId": "DR001", 
  "alcoholLevel": 0.02,
  "heartRate": 72,
  "temperature": 36.5,
  "timestamp": 1234567890
}
```

## 🧪 Step 6: Testing the Connection

### Test 1: Manual Button Test
- Press the test button on your ESP32
- Check Serial Monitor for measurements
- Verify data appears on dashboard

### Test 2: Alcohol Detection Simulation
- Breathe on the MQ-3 sensor (or use alcohol-based hand sanitizer nearby)
- Should trigger high alcohol reading
- Engine should lock automatically
- Dashboard should show alert

### Test 3: Heart Rate Monitoring
- Place finger on MAX30102 sensor
- Should detect heartbeat and show BPM
- Dashboard should update with heart rate data

## 🔧 Troubleshooting

### Common Issues:

#### ESP32 Won't Connect to WiFi:
- Check WiFi credentials are correct
- Ensure using 2.4GHz network (not 5GHz)
- Try moving closer to router
- Check if network allows device connections

#### Can't Reach Server:
- Verify your computer's IP address
- Check Windows Firewall settings
- Ensure your server is running on port 3000
- Try accessing `http://YOUR_IP:3000` from another device

#### Sensors Not Working:
- Check wiring connections
- Verify power supply (3.3V vs 5V)
- Allow MQ-3 sensor warm-up time (2-3 minutes)
- Test sensors individually

#### No Data on Dashboard:
- Check Serial Monitor for HTTP response codes
- Verify API endpoint is correct
- Check if driver/vehicle IDs exist in database
- Look for JavaScript errors in browser console

### Debug Commands:
```cpp
// Add these to your Arduino code for debugging:
Serial.println("WiFi Status: " + String(WiFi.status()));
Serial.println("Server URL: " + String(serverURL));
Serial.println("HTTP Response: " + String(httpResponseCode));
```

## 📱 Step 7: Dashboard Monitoring

### Real-Time Features:
- **Live sensor readings** in dashboard table
- **Automatic alerts** when alcohol detected
- **Engine status updates** (locked/unlocked)
- **Driver status changes** (safe/warning/drunk)
- **Historical data charts**

### Dashboard Sections to Monitor:
1. **Real-time Driver Status** - Shows current readings
2. **Alerts** - Displays alcohol detection alerts
3. **Analytics** - Charts of sensor data over time
4. **Vehicles** - Engine status and control

## 🔐 Security Considerations

### Production Deployment:
- Change default driver/vehicle IDs
- Implement HTTPS for secure communication
- Add authentication for API endpoints
- Use encrypted WiFi networks
- Regular firmware updates

### Data Privacy:
- Sensor data is stored locally in your MongoDB
- No data sent to external servers
- Real-time monitoring only within your network

## 📊 Expected Results

Once connected, you should see:
- **Dashboard updates every 5 seconds** with new sensor data
- **Automatic engine locking** when alcohol detected
- **Real-time alerts** for violations
- **Historical tracking** of all measurements
- **Driver performance analytics**

## 🎯 Next Steps

1. **Calibrate sensors** for accurate readings
2. **Add GPS module** for location tracking
3. **Implement RFID** for driver identification
4. **Add more vehicles** to your fleet
5. **Set up email notifications** for critical alerts

Your ESP32 is now fully integrated with your web dashboard for comprehensive driver monitoring!