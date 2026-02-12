# Complete Installation Guide

## 📋 Required Downloads & Technologies

### 1. Software Downloads

#### Node.js (Required)
- **Download**: https://nodejs.org/
- **Version**: 18.x or higher
- **Installation**: Download and run the installer for your OS

#### MongoDB Community Server (Required)
- **Download**: https://www.mongodb.com/try/download/community
- **Version**: 6.0 or higher
- **Installation**: 
  - Windows: Download MSI installer
  - macOS: `brew install mongodb-community`
  - Ubuntu: `sudo apt install mongodb`

#### Arduino IDE (Required for Hardware)
- **Download**: https://www.arduino.cc/en/software
- **Version**: 2.0 or higher
- **Installation**: Download and install for your OS

#### Git (Optional but Recommended)
- **Download**: https://git-scm.com/downloads
- **Installation**: Download and install for your OS

### 2. Hardware Components

#### Microcontroller
- **ESP32 Development Board** (recommended)
  - Alternative: Arduino Uno + WiFi module
  - Price: $10-15
  - Where to buy: Amazon, AliExpress, local electronics stores

#### Sensors
1. **MQ-3 Alcohol Sensor**
   - Price: $5-10
   - Specifications: 3.3V/5V compatible
   
2. **MAX30102 Heart Rate Sensor**
   - Price: $8-12
   - Features: Heart rate and SpO2 monitoring
   
3. **DS18B20 Temperature Sensor**
   - Price: $3-5
   - Features: Waterproof, digital output

#### Control Components
1. **5V Relay Module**
   - Price: $3-5
   - For engine control
   
2. **LEDs** (Red, Yellow, Green)
   - Price: $1-2
   - For status indication
   
3. **Buzzer**
   - Price: $2-3
   - For audio alerts

#### Additional Components
- Breadboard and jumper wires
- Resistors (220Ω for LEDs)
- 12V power supply (for relay)
- Project enclosure (optional)

## 🚀 Step-by-Step Installation

### Step 1: System Preparation

#### Windows
```cmd
# Check if Node.js is installed
node --version
npm --version

# Check if MongoDB is installed
mongod --version
```

#### macOS/Linux
```bash
# Check if Node.js is installed
node --version
npm --version

# Check if MongoDB is installed
mongod --version
```

### Step 2: Project Setup

1. **Create Project Directory**
```bash
mkdir iot-driver-management
cd iot-driver-management
```

2. **Download/Clone Project Files**
```bash
# If using Git
git clone <repository-url> .

# Or download and extract ZIP file
```

3. **Install Node.js Dependencies**
```bash
npm install
```

### Step 3: Database Configuration

#### Windows
1. **Start MongoDB Service**
   - Open Services (services.msc)
   - Find "MongoDB Server"
   - Right-click → Start

2. **Verify MongoDB is Running**
```cmd
mongo --eval "db.adminCommand('ismaster')"
```

#### macOS
```bash
# Start MongoDB
brew services start mongodb-community

# Verify connection
mongo --eval "db.adminCommand('ismaster')"
```

#### Linux
```bash
# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify connection
mongo --eval "db.adminCommand('ismaster')"
```

### Step 4: Environment Configuration

1. **Create Environment File**
```bash
cp .env.example .env
```

2. **Edit .env File**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/driver_management

# Security
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_specific_password

# System Configuration
ALCOHOL_THRESHOLD=0.08
MAX_DRUNK_ATTEMPTS=4
PORT=3000
```

### Step 5: Arduino IDE Setup

1. **Install Arduino IDE**
   - Download from https://www.arduino.cc/en/software
   - Install following the setup wizard

2. **Add ESP32 Board Support**
   - Open Arduino IDE
   - Go to File → Preferences
   - Add this URL to "Additional Board Manager URLs":
     ```
     https://dl.espressif.com/dl/package_esp32_index.json
     ```
   - Go to Tools → Board → Boards Manager
   - Search for "ESP32" and install

3. **Install Required Libraries**
   - Go to Tools → Manage Libraries
   - Install these libraries:
     - `ArduinoJson` by Benoit Blanchon
     - `WebSocketsClient` by Markus Sattler
     - `MAX30105lib` by SparkFun
     - `OneWire` by Jim Studt
     - `DallasTemperature` by Miles Burton

### Step 6: Hardware Assembly

#### ESP32 Pin Connections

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

#### Wiring Diagram
```
ESP32                    Components
=====                    ==========
3.3V ----+-------------- MQ-3 VCC
         +-------------- MAX30102 VCC
         +-------------- DS18B20 VCC
         
GND  ----+-------------- All component GND
         +-------------- LED cathodes (through resistors)
         +-------------- Button one side
         
GPIO36 ----------------- MQ-3 A0
GPIO21 ----------------- MAX30102 SDA
GPIO22 ----------------- MAX30102 SCL
GPIO4  ----------------- DS18B20 Data
GPIO2  ----------------- Relay IN
GPIO18 ----------------- Green LED anode
GPIO19 ----------------- Yellow LED anode
GPIO21 ----------------- Red LED anode
GPIO5  ----------------- Buzzer positive
GPIO22 ----------------- Button other side

VIN (5V) --------------- Relay VCC
```

### Step 7: Upload Arduino Code

1. **Open Arduino Code**
   - Open `arduino/driver_monitoring_system.ino`

2. **Configure WiFi and Server**
   ```cpp
   // Update these lines in the code:
   const char* ssid = "YOUR_WIFI_NETWORK_NAME";
   const char* password = "YOUR_WIFI_PASSWORD";
   const char* serverURL = "http://YOUR_COMPUTER_IP:3000";
   ```

3. **Upload Code**
   - Connect ESP32 to computer via USB
   - Select Board: "ESP32 Dev Module"
   - Select correct COM port
   - Click Upload button

### Step 8: Initialize Database

1. **Seed Sample Data**
```bash
node scripts/seed-data.js
```

2. **Verify Data**
```bash
# Connect to MongoDB
mongo driver_management

# Check collections
show collections
db.drivers.find()
db.vehicles.find()
```

### Step 9: Start the System

1. **Start the Server**
```bash
# Development mode (auto-restart on changes)
npm run dev

# Production mode
npm start
```

2. **Access the Dashboard**
   - Open browser: http://localhost:3000
   - Login with:
     - Username: `admin`
     - Password: `password`

### Step 10: Test the System

1. **Hardware Test**
   - Power on ESP32
   - Check serial monitor for connection status
   - Press test button to trigger measurement
   - Breathe on alcohol sensor to test detection

2. **Dashboard Test**
   - Check real-time data updates
   - Verify alert notifications
   - Test driver management features

## 🔧 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# macOS:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

#### 2. ESP32 Upload Failed
- Check USB cable connection
- Try different USB port
- Hold BOOT button while uploading
- Check if correct board and port selected

#### 3. Sensor Not Working
- Verify wiring connections
- Check power supply (3.3V vs 5V)
- Allow MQ-3 sensor warm-up time (2-3 minutes)
- Test sensors individually

#### 4. WiFi Connection Issues
- Ensure 2.4GHz network (ESP32 doesn't support 5GHz)
- Check WiFi credentials in code
- Verify network allows device connections

#### 5. Dashboard Not Loading
- Check if server is running on correct port
- Verify MongoDB connection
- Check browser console for errors
- Clear browser cache

### Getting Help

1. **Check Logs**
```bash
# Server logs
npm run dev

# Arduino serial monitor
Tools → Serial Monitor (115200 baud)
```

2. **Test Components**
```bash
# Test database connection
node scripts/test-db.js

# Test API endpoints
curl http://localhost:3000/api/dashboard/stats
```

## 📚 Additional Resources

### Documentation
- [Node.js Documentation](https://nodejs.org/docs/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [ESP32 Arduino Core](https://docs.espressif.com/projects/arduino-esp32/)
- [Bootstrap Documentation](https://getbootstrap.com/docs/)

### Hardware Guides
- [ESP32 Pinout Reference](https://randomnerdtutorials.com/esp32-pinout-reference-gpios/)
- [MQ-3 Sensor Guide](https://lastminuteengineers.com/mq3-alcohol-sensor-arduino-tutorial/)
- [MAX30102 Tutorial](https://lastminuteengineers.com/max30102-pulse-oximeter-heart-rate-sensor-arduino-tutorial/)

### Video Tutorials
- ESP32 Getting Started
- MongoDB Installation Guide
- Node.js Web Development Basics

## 🎯 Next Steps

After successful installation:

1. **Customize Configuration**
   - Adjust alcohol threshold for your region
   - Configure email notifications
   - Set up SSL certificates for production

2. **Add More Features**
   - GPS tracking integration
   - Mobile app development
   - Advanced analytics

3. **Production Deployment**
   - Set up cloud database
   - Configure reverse proxy
   - Implement backup strategies

4. **Scale the System**
   - Add more vehicles and drivers
   - Implement load balancing
   - Set up monitoring and logging