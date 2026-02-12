/*
 * IoT Driver Management System - ESP32 Code
 * Monitors alcohol level, heart rate, and temperature
 * Sends data to web server and controls engine relay
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <WebSocketsClient.h>
#include "MAX30105.h"
#include "heartRate.h"
#include <OneWire.h>
#include <DallasTemperature.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server configuration
const char* serverURL = "http://192.168.1.100:3000"; // Replace with your server IP
const char* websocketHost = "192.168.1.100";
const int websocketPort = 3000;

// Pin definitions
#define MQ3_PIN A0              // MQ-3 alcohol sensor
#define TEMP_PIN 4              // DS18B20 temperature sensor
#define RELAY_PIN 2             // Engine control relay
#define BUZZER_PIN 5            // Alert buzzer
#define LED_SAFE_PIN 18         // Green LED (Safe)
#define LED_WARNING_PIN 19      // Yellow LED (Warning)
#define LED_DANGER_PIN 21       // Red LED (Danger)
#define BUTTON_PIN 22           // Test button

// Sensor objects
MAX30105 particleSensor;
OneWire oneWire(TEMP_PIN);
DallasTemperature temperatureSensor(&oneWire);
WebSocketsClient webSocket;

// Configuration
const String VEHICLE_ID = "VH001";  // Unique vehicle identifier
const String DRIVER_ID = "DR001";   // Current driver ID (can be changed via RFID/keypad)
const float ALCOHOL_THRESHOLD = 0.08; // 0.08% BAC threshold
const int SAMPLE_SIZE = 10;
const int MEASUREMENT_INTERVAL = 5000; // 5 seconds

// Variables
float alcoholLevel = 0.0;
int heartRate = 0;
float temperature = 0.0;
bool engineLocked = true;
unsigned long lastMeasurement = 0;
unsigned long lastHeartBeat = 0;
int heartRateBuffer[4];
byte heartRateIndex = 0;
bool fingerDetected = false;

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_SAFE_PIN, OUTPUT);
  pinMode(LED_WARNING_PIN, OUTPUT);
  pinMode(LED_DANGER_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  
  // Start with engine locked
  digitalWrite(RELAY_PIN, LOW);
  setLEDStatus("LOCKED");
  
  // Initialize sensors
  if (!particleSensor.begin()) {
    Serial.println("MAX30105 not found");
  } else {
    particleSensor.setup();
    particleSensor.setPulseAmplitudeRed(0x0A);
    particleSensor.setPulseAmplitudeGreen(0);
  }
  
  temperatureSensor.begin();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Initialize WebSocket
  webSocket.begin(websocketHost, websocketPort, "/socket.io/?EIO=4&transport=websocket");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
  
  Serial.println("Driver Monitoring System Initialized");
  playStartupSound();
}

void loop() {
  webSocket.loop();
  
  // Check if it's time for measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performMeasurements();
    lastMeasurement = millis();
  }
  
  // Check test button
  if (digitalRead(BUTTON_PIN) == LOW) {
    delay(50); // Debounce
    if (digitalRead(BUTTON_PIN) == LOW) {
      Serial.println("Manual test initiated");
      performMeasurements();
      delay(1000); // Prevent multiple triggers
    }
  }
  
  delay(100);
}

void connectToWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.print("Connected! IP address: ");
  Serial.println(WiFi.localIP());
}

void performMeasurements() {
  Serial.println("=== Starting Measurements ===");
  
  // Read alcohol level
  alcoholLevel = readAlcoholLevel();
  
  // Read heart rate
  heartRate = readHeartRate();
  
  // Read temperature
  temperature = readTemperature();
  
  // Display readings
  Serial.printf("Alcohol: %.3f%% BAC\n", alcoholLevel);
  Serial.printf("Heart Rate: %d BPM\n", heartRate);
  Serial.printf("Temperature: %.2f°C\n", temperature);
  
  // Process results and control engine
  processResults();
  
  // Send data to server
  sendDataToServer();
}

float readAlcoholLevel() {
  int totalReading = 0;
  
  // Take multiple samples for accuracy
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    totalReading += analogRead(MQ3_PIN);
    delay(100);
  }
  
  int averageReading = totalReading / SAMPLE_SIZE;
  
  // Convert to BAC percentage (calibration needed)
  // This is a simplified conversion - real calibration required
  float voltage = (averageReading / 4095.0) * 3.3;
  float bac = (voltage - 0.4) * 0.5; // Simplified formula
  
  return max(0.0f, bac);
}

int readHeartRate() {
  long irValue = particleSensor.getIR();
  
  if (checkForBeat(irValue)) {
    fingerDetected = true;
    
    // Calculate time between beats
    long delta = millis() - lastHeartBeat;
    lastHeartBeat = millis();
    
    // Calculate BPM
    int beatsPerMinute = 60 / (delta / 1000.0);
    
    if (beatsPerMinute < 255 && beatsPerMinute > 20) {
      // Store valid reading
      heartRateBuffer[heartRateIndex] = beatsPerMinute;
      heartRateIndex = (heartRateIndex + 1) % 4;
      
      // Calculate average
      long total = 0;
      for (int i = 0; i < 4; i++) {
        total += heartRateBuffer[i];
      }
      return total / 4;
    }
  } else {
    fingerDetected = (irValue > 50000);
  }
  
  return fingerDetected ? heartRate : 0; // Return last valid reading or 0
}

float readTemperature() {
  temperatureSensor.requestTemperatures();
  float temp = temperatureSensor.getTempCByIndex(0);
  
  if (temp == DEVICE_DISCONNECTED_C) {
    return 0.0;
  }
  
  return temp;
}

void processResults() {
  String status = "SAFE";
  bool lockEngine = false;
  
  // Check alcohol level
  if (alcoholLevel >= ALCOHOL_THRESHOLD) {
    status = "DRUNK";
    lockEngine = true;
    Serial.println("ALERT: Alcohol detected above threshold!");
    playAlertSound();
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    Serial.println("WARNING: Alcohol level approaching threshold");
  }
  
  // Check heart rate (basic health monitoring)
  if (heartRate > 0) {
    if (heartRate > 120 || heartRate < 50) {
      Serial.println("WARNING: Abnormal heart rate detected");
      if (status == "SAFE") status = "WARNING";
    }
  }
  
  // Check temperature
  if (temperature > 38.0 || temperature < 35.0) {
    Serial.println("WARNING: Abnormal body temperature");
    if (status == "SAFE") status = "WARNING";
  }
  
  // Control engine
  if (lockEngine && !engineLocked) {
    lockEngine();
  } else if (!lockEngine && engineLocked && status == "SAFE") {
    unlockEngine();
  }
  
  setLEDStatus(status);
}

void lockEngine() {
  digitalWrite(RELAY_PIN, LOW);
  engineLocked = true;
  Serial.println("ENGINE LOCKED");
}

void unlockEngine() {
  digitalWrite(RELAY_PIN, HIGH);
  engineLocked = false;
  Serial.println("ENGINE UNLOCKED");
}

void setLEDStatus(String status) {
  // Turn off all LEDs
  digitalWrite(LED_SAFE_PIN, LOW);
  digitalWrite(LED_WARNING_PIN, LOW);
  digitalWrite(LED_DANGER_PIN, LOW);
  
  if (status == "SAFE") {
    digitalWrite(LED_SAFE_PIN, HIGH);
  } else if (status == "WARNING") {
    digitalWrite(LED_WARNING_PIN, HIGH);
  } else if (status == "DRUNK" || status == "LOCKED") {
    digitalWrite(LED_DANGER_PIN, HIGH);
  }
}

void sendDataToServer() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(String(serverURL) + "/api/sensors/data");
    http.addHeader("Content-Type", "application/json");
    
    // Create JSON payload
    DynamicJsonDocument doc(1024);
    doc["vehicleId"] = VEHICLE_ID;
    doc["driverId"] = DRIVER_ID;
    doc["alcoholLevel"] = alcoholLevel;
    doc["heartRate"] = heartRate;
    doc["temperature"] = temperature;
    doc["timestamp"] = millis();
    
    // Add location if GPS available
    // doc["location"]["lat"] = gpsLat;
    // doc["location"]["lng"] = gpsLng;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    int httpResponseCode = http.POST(jsonString);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Server Response: " + response);
      
      // Parse response for engine control commands
      DynamicJsonDocument responseDoc(1024);
      deserializeJson(responseDoc, response);
      
      String engineAction = responseDoc["engineAction"];
      if (engineAction == "LOCKED" && !engineLocked) {
        lockEngine();
      } else if (engineAction == "UNLOCKED" && engineLocked) {
        unlockEngine();
      }
      
    } else {
      Serial.println("Error sending data: " + String(httpResponseCode));
    }
    
    http.end();
  }
}

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("WebSocket Disconnected");
      break;
      
    case WStype_CONNECTED:
      Serial.printf("WebSocket Connected to: %s\n", payload);
      break;
      
    case WStype_TEXT:
      Serial.printf("WebSocket Message: %s\n", payload);
      // Handle real-time commands from server
      handleWebSocketMessage((char*)payload);
      break;
      
    default:
      break;
  }
}

void handleWebSocketMessage(String message) {
  DynamicJsonDocument doc(512);
  deserializeJson(doc, message);
  
  String command = doc["command"];
  
  if (command == "LOCK_ENGINE") {
    lockEngine();
  } else if (command == "UNLOCK_ENGINE") {
    unlockEngine();
  } else if (command == "TEST_NOW") {
    performMeasurements();
  }
}

void playStartupSound() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(200);
    digitalWrite(BUZZER_PIN, LOW);
    delay(200);
  }
}

void playAlertSound() {
  for (int i = 0; i < 5; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(500);
    digitalWrite(BUZZER_PIN, LOW);
    delay(500);
  }
}