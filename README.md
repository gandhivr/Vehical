# IoT Driver Management System

A comprehensive full-stack IoT solution for transport businesses to monitor driver safety, prevent drunk driving, and manage fleet operations in real-time.

## 🚗 Features

### Core Functionality
- **Real-time Alcohol Detection**: MQ-3 sensor monitors driver's alcohol level before engine start
- **Health Monitoring**: Heart rate and temperature sensors for driver wellness
- **Automatic Engine Control**: Engine locks automatically when alcohol is detected
- **Driver Management**: Track drunk driving attempts with automatic termination after 4 violations
- **Real-time Dashboard**: Live monitoring of all drivers and vehicles
- **Alert System**: Instant notifications for violations and emergencies
- **Historical Analytics**: Comprehensive logs and reporting

### Safety Features
- Engine immobilization for drunk drivers
- Real-time vital signs monitoring
- Emergency alert system
- Driver replacement suggestions
- Comprehensive audit trails

## 🛠 Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.IO** for real-time communication
- **JWT** authentication
- **Bcrypt** password hashing

### Frontend
- **HTML5, CSS3, JavaScript**
- **Bootstrap 5** for responsive design
- **Chart.js** for data visualization
- **Socket.IO Client** for real-time updates

### Hardware
- **ESP32** microcontroller
- **MQ-3** alcohol sensor
- **MAX30102** heart rate sensor
- **DS18B20** temperature sensor
- **Relay module** for engine control
- **LEDs and Buzzer** for status indication

## 📋 Prerequisites

### Software Requirements
1. **Node.js** (v18 or higher)
2. **MongoDB** Community Server
3. **Arduino IDE** (for ESP32 programming)
4. **Git** for version control

### Hardware Requirements
1. ESP32 development board
2. MQ-3 alcohol sensor
3. MAX30102 heart rate sensor
4. DS18B20 temperature sensor
5. 5V relay module
6. LEDs (Red, Yellow, Green)
7. Buzzer
8. Breadboard and jumper wires
9. 12V power supply for relay

## 🚀 Installation Guide

### 1. Clone the Repository
```bash
git clone <repository-url>
cd iot-driver-management-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup
```bash
# Install MongoDB Community Server
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community
# Ubuntu: sudo apt install mongodb

# Start MongoDB service
# Windows: Start MongoDB service from Services
# macOS/Linux: sudo systemctl start mongod
```

### 4. Environment Configuration
```bash
# Copy and edit environment variables
cp .env.example .env
```

Edit `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/driver_management
JWT_SECRET=your_super_secret_jwt_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
ALCOHOL_THRESHOLD=0.08
MAX_DRUNK_ATTEMPTS=4
```

### 5. Hardware Setup

#### ESP32 Pin Connections:
```
MQ-3 Sensor:
- VCC → 3.3V
- GND → GND
- A0 → GPIO36 (A0)

MAX30102 Heart Rate Sensor:
- VCC → 3.3V
- GND → GND
- SDA → GPIO21
- SCL → GPIO22

DS18B20 Temperature Sensor:
- VCC → 3.3V
- GND → GND
- Data → GPIO4

Relay Module:
- VCC → 5V
- GND → GND
- IN → GPIO2

Status LEDs:
- Green LED → GPIO18
- Yellow LED → GPIO19
- Red LED → GPIO21

Buzzer:
- Positive → GPIO5
- Negative → GND

Test Button:
- One side → GPIO22
- Other side → GND
```

### 6. Arduino/ESP32 Setup

1. Install Arduino IDE
2. Add ESP32 board support:
   - File → Preferences
   - Add to Additional Board Manager URLs: 
     `https://dl.espressif.com/dl/package_esp32_index.json`
   - Tools → Board → Boards Manager → Search "ESP32" → Install

3. Install Required Libraries:
   ```
   - WiFi (built-in)
   - HTTPClient (built-in)
   - ArduinoJson
   - WebSocketsClient
   - MAX30105lib
   - OneWire
   - DallasTemperature
   ```

4. Upload the code:
   - Open `arduino/driver_monitoring_system.ino`
   - Update WiFi credentials and server IP
   - Select ESP32 board and port
   - Upload the code

## 🏃‍♂️ Running the System

### 1. Start the Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 2. Access the Dashboard
Open your browser and navigate to:
```
http://localhost:3000
```

Default login credentials:
- Username: `admin`
- Password: `password`

### 3. Initialize Sample Data
```bash
# Create sample drivers and vehicles
node scripts/seed-data.js
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify token

### Drivers
- `GET /api/drivers` - Get all drivers
- `POST /api/drivers` - Create new driver
- `PUT /api/drivers/:id` - Update driver
- `POST /api/drivers/:driverId/assign-vehicle/:vehicleId` - Assign vehicle
- `GET /api/drivers/:id/tests` - Get driver's test history

### Vehicles
- `GET /api/vehicles` - Get all vehicles
- `POST /api/vehicles` - Create new vehicle
- `GET /api/vehicles/available/list` - Get available vehicles

### Sensors
- `POST /api/sensors/data` - Receive sensor data from IoT device
- `GET /api/sensors/realtime` - Get real-time sensor data

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/alerts` - Get recent alerts
- `GET /api/dashboard/tests/recent` - Get recent test data

## 🔧 Configuration

### Alcohol Threshold
Adjust the alcohol detection threshold in `.env`:
```env
ALCOHOL_THRESHOLD=0.08  # 0.08% BAC (legal limit in many countries)
```

### Maximum Drunk Attempts
Set the number of allowed violations before driver termination:
```env
MAX_DRUNK_ATTEMPTS=4
```

### Email Notifications
Configure SMTP settings for email alerts:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password  # Use app-specific password for Gmail
```

## 📱 Dashboard Features

### Real-time Monitoring
- Live driver status updates
- Real-time sensor data visualization
- Engine status monitoring
- Alert notifications

### Driver Management
- Add/edit driver profiles
- Assign vehicles to drivers
- Track violation history
- Automatic termination system

### Analytics
- Historical test data
- Driver performance metrics
- Fleet utilization reports
- Safety compliance tracking

## 🚨 Alert System

The system generates alerts for:
- Alcohol detection above threshold
- Driver reaching final warning (3/4 attempts)
- Automatic driver termination
- Engine lock/unlock events
- System errors and malfunctions

## 🔒 Security Features

- JWT-based authentication
- Encrypted password storage
- Secure API endpoints
- Input validation and sanitization
- Rate limiting on critical endpoints

## 🧪 Testing

### Hardware Testing
1. Power on the ESP32 system
2. Wait for WiFi connection
3. Press the test button to initiate measurement
4. Breathe on the alcohol sensor to simulate detection
5. Check dashboard for real-time updates

### Software Testing
```bash
# Run API tests
npm test

# Test database connection
node scripts/test-db.js
```

## 🐛 Troubleshooting

### Common Issues

1. **ESP32 not connecting to WiFi**
   - Check WiFi credentials in Arduino code
   - Ensure WiFi network is 2.4GHz (ESP32 doesn't support 5GHz)

2. **Sensor readings are incorrect**
   - Check wiring connections
   - Calibrate sensors according to manufacturer specifications
   - Allow warm-up time for MQ-3 sensor (2-3 minutes)

3. **Dashboard not updating**
   - Check server logs for errors
   - Verify MongoDB connection
   - Ensure Socket.IO is working properly

4. **Engine relay not working**
   - Check relay wiring and power supply
   - Verify relay module compatibility (5V vs 3.3V)
   - Test relay manually with multimeter

## 📈 Future Enhancements

- GPS tracking integration
- Mobile app for drivers
- Facial recognition for driver identification
- Advanced analytics with machine learning
- Integration with fleet management systems
- Multi-language support
- Voice alerts and commands

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For technical support or questions:
- Create an issue on GitHub
- Email: support@drivermanagement.com
- Documentation: [Wiki](link-to-wiki)

## 🙏 Acknowledgments

- ESP32 community for hardware support
- Chart.js for visualization components
- Bootstrap team for UI framework
- MongoDB team for database solution