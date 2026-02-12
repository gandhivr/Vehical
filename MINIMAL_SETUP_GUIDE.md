# 🍺 Minimal Alcohol Sensor Setup - ESP32 + MQ-3 Only

## What You Need
- **ESP32 Development Board** 
- **MQ-3 Alcohol Sensor**
- **3 Jumper Wires** (Male-to-Male)
- **USB Cable** (to connect ESP32 to computer)

That's it! No LEDs, no breadboard, no other components needed.

## 🔌 Super Simple Wiring

Only 3 connections needed:

```
ESP32 Pin    →    MQ-3 Sensor Pin
================================
3.3V         →    VCC (Power)
GND          →    GND (Ground)  
GPIO36 (A0)  →    A0  (Signal)
```

### Visual Guide:
```
ESP32 Board                MQ-3 Sensor
┌─────────────┐           ┌─────────────┐
│             │           │             │
│    3.3V ●───┼───────────┼───● VCC     │
│             │           │             │
│     GND ●───┼───────────┼───● GND     │
│             │           │             │
│  GPIO36 ●───┼───────────┼───● A0      │
│             │           │             │
└─────────────┘           └─────────────┘
```

## 💻 Arduino IDE Setup

### 1. Install ESP32 Support:
- Open Arduino IDE
- File → Preferences
- Add: `https://dl.espressif.com/dl/package_esp32_index.json`
- Tools → Board → Boards Manager
- Search "ESP32" and install

### 2. Install Library:
- Tools → Manage Libraries
- Search: **ArduinoJson**
- Install by Benoit Blanchon

## ⚙️ Configuration

### Update WiFi Settings:
Open `arduino/minimal_alcohol_sensor.ino` and change:

```cpp
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverURL = "http://10.27.132.121:3000";
```

### Upload to ESP32:
1. Connect ESP32 via USB
2. Tools → Board → "ESP32 Dev Module"
3. Tools → Port → Select your COM port
4. Click Upload button
5. Open Serial Monitor (115200 baud)

## 📺 What You'll See

### Serial Monitor Output:
```
🌐 Connecting to WiFi....
✅ WiFi Connected!
📡 IP: 192.168.1.105
🌐 Server: http://10.27.132.121:3000

================================
🍺 MINIMAL ALCOHOL MONITOR
================================
Hardware: ESP32 + MQ-3 sensor only
Press BOOT button for manual test
Auto readings every 3 seconds
Built-in LED shows status

🔥 Warming up MQ-3 sensor...
   Warm-up: 30 seconds remaining
✅ Sensor ready!

🧪 Reading MQ-3 sensor...
📊 Readings: 1245 1234 1256 1245 1267
📈 Average: 1249
⚡ Voltage: 1.01V
🍺 Alcohol: 0.204% BAC
🚨 DANGER: Alcohol above threshold!
🔒 Engine would be LOCKED
📤 Sending to dashboard...
📋 Data: {"vehicleId":"VH001","driverId":"DR001","alcoholLevel":0.204}
✅ Response (200): {"success":true,"result":"FAIL","engineAction":"LOCKED"}
─────────────────────────
```

### Built-in LED Indicators:
- **Blinking**: Connecting to WiFi or warming up
- **Solid ON**: Normal operation (safe)
- **3 Slow Blinks**: Warning level detected
- **10 Fast Blinks**: Danger level detected
- **2 Quick Blinks**: Data sent successfully

## 🧪 Testing Your Sensor

### Method 1: Breath Test
1. Wait for 30-second warm-up
2. Breathe gently on sensor (don't blow hard)
3. Watch Serial Monitor for readings
4. Check dashboard for updates

### Method 2: Hand Sanitizer Test
1. Put sanitizer on tissue
2. Hold near sensor (don't touch)
3. Should show high alcohol reading
4. Dashboard should show alert

### Method 3: Manual Test
- Press **BOOT button** on ESP32
- Forces immediate reading
- Good for testing without waiting

## 🌐 Dashboard Integration

### Data Flow:
```
MQ-3 → ESP32 → WiFi → Server → Dashboard
```

### What Updates on Dashboard:
- **Real-time alcohol levels** every 3 seconds
- **Driver status** (SAFE/WARNING/DRUNK)
- **Engine control** (LOCKED/UNLOCKED)
- **Alert notifications**
- **Historical charts**

## 🔧 Troubleshooting

### Sensor Issues:
- **No readings changing**: Check 3.3V power connection
- **Always zero**: Check A0 signal wire
- **Unstable readings**: Wait full 30-second warm-up
- **Too sensitive**: Adjust calibration in code

### WiFi Issues:
- **Won't connect**: Check SSID/password spelling
- **Keeps disconnecting**: Move closer to router
- **Wrong network**: Ensure 2.4GHz (not 5GHz)

### Server Issues:
- **HTTP errors**: Check IP address is correct
- **No response**: Ensure server running (`npm start`)
- **Firewall**: Windows may block port 3000

### Dashboard Issues:
- **No data**: Check browser console for errors
- **Old data**: Refresh page (F5)
- **Wrong readings**: Check driver/vehicle IDs match

## 📊 Calibration

### Adjusting Sensitivity:
In the code, find this line:
```cpp
bac = (voltage - 0.5) * 0.4;
```

- **0.5**: Baseline voltage (clean air)
- **0.4**: Sensitivity multiplier

### To Calibrate:
1. **Clean air**: Note voltage in fresh air
2. **With alcohol**: Note voltage when alcohol present
3. **Adjust values** based on your sensor

### Example Adjustments:
- More sensitive: Change 0.4 to 0.6
- Less sensitive: Change 0.4 to 0.2
- Different baseline: Change 0.5 to your clean air voltage

## 🎯 Expected Results

Once working:
- **Automatic readings** every 3 seconds
- **Dashboard updates** in real-time
- **Engine lock alerts** when alcohol detected
- **Historical data** stored in database
- **LED feedback** on ESP32

## 🚀 Next Steps

1. **Test thoroughly** with different alcohol sources
2. **Fine-tune calibration** for your sensor
3. **Add physical relay** for real engine control
4. **Add more vehicles** to your system
5. **Implement driver cards** (RFID)

Your minimal alcohol monitoring system is ready to go!