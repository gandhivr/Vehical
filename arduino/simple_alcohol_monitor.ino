/*
 * Simple Alcohol Monitor - ESP32 + MQ-3 Sensor
 * Sends alcohol level data to web dashboard
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi credentials - CHANGE THESE
const char* ssid = "YOUR_WIFI_NETWORK_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// Server configuration - CHANGE THIS IP
const char* serverURL = "http://10.27.132.121:3000";

// Pin definitions
#define MQ3_PIN A0              // MQ-3 alcohol sensor analog pin
#define LED_PIN 2               // Built-in LED for status
#define BUTTON_PIN 0            // Built-in button for manual test

// Configuration
const String VEHICLE_ID = "VH001";  // Vehicle identifier
const String DRIVER_ID = "DR001";   // Driver identifier
const float ALCOHOL_THRESHOLD = 0.08; // 0.08% BAC threshold
const int SAMPLE_SIZE = 10;          // Number of samples to average
const int MEASUREMENT_INTERVAL = 5000; // 5 seconds between measurements

// Variables
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;
bool ledState = false;

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  
  // Startup indication
  blinkLED(3);
  
  // Connect to WiFi
  connectToWiFi();
  
  Serial.println("=================================");
  Serial.println("🍺 Alcohol Monitor Initialized");
  Serial.println("=================================");
  Serial.println("Press BOOT button for manual test");
  Serial.println("Automatic readings every 5 seconds");
  Serial.println();
}

void loop() {
  // Check if it's time for automatic measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performAlcoholTest();
    lastMeasurement = millis();
  }
  
  // Check for manual test button (BOOT button)
  if (digitalRead(BUTTON_PIN) == LOW) {
    delay(50); // Debounce
    if (digitalRead(BUTTON_PIN) == LOW) {
      Serial.println("🔴 Manual test initiated by button press");
      performAlcoholTest();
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
    digitalWrite(LED_PIN, !digitalRead(LED_PIN)); // Blink while connecting
  }
  
  digitalWrite(LED_PIN, HIGH); // Solid LED when connected
  Serial.println();
  Serial.println("✅ WiFi Connected!");
  Serial.print("📡 IP address: ");
  Serial.println(WiFi.localIP());
  Serial.print("🌐 Server URL: ");
  Serial.println(serverURL);
  Serial.println();
}

void performAlcoholTest() {
  Serial.println("🧪 Reading alcohol sensor...");
  
  // Read alcohol level
  alcoholLevel = readAlcoholLevel();
  
  // Display reading
  Serial.printf("🍺 Alcohol Level: %.3f%% BAC\n", alcoholLevel);
  
  // Determine status
  String status = "SAFE";
  String result = "PASS";
  
  if (alcoholLevel >= ALCOHOL_THRESHOLD) {
    status = "DRUNK";
    result = "FAIL";
    Serial.println("🚨 ALERT: Alcohol detected above threshold!");
    blinkLED(5); // Alert blink
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️  WARNING: Alcohol level approaching threshold");
    blinkLED(2); // Warning blink
  } else {
    Serial.println("✅ Safe to drive");
    digitalWrite(LED_PIN, HIGH); // Solid LED for safe
  }
  
  // Send data to server
  sendDataToServer(status, result);
  
  Serial.println("─────────────────────────────────");
}

float readAlcoholLevel() {
  int totalReading = 0;
  
  // Take multiple samples for accuracy
  Serial.print("📊 Sampling: ");
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    int reading = analogRead(MQ3_PIN);
    totalReading += reading;
    Serial.print(reading);
    if (i < SAMPLE_SIZE - 1) Serial.print(", ");
    delay(100);
  }
  Serial.println();
  
  int averageReading = totalReading / SAMPLE_SIZE;
  Serial.printf("📈 Average reading: %d\n", averageReading);
  
  // Convert to BAC percentage
  // MQ-3 calibration: adjust these values based on your sensor
  float voltage = (averageReading / 4095.0) * 3.3;
  float bac = 0.0;
  
  // Simple calibration formula (you may need to adjust this)
  if (voltage > 0.4) {
    bac = (voltage - 0.4) * 0.5; // Simplified conversion
  }
  
  // Ensure non-negative value
  bac = max(0.0f, bac);
  
  Serial.printf("⚡ Voltage: %.2fV\n", voltage);
  
  return bac;
}

void sendDataToServer(String status, String result) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi not connected, skipping data send");
    return;
  }
  
  Serial.println("📤 Sending data to server...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/sensors/data");
  http.addHeader("Content-Type", "application/json");
  
  // Create JSON payload
  DynamicJsonDocument doc(512);
  doc["vehicleId"] = VEHICLE_ID;
  doc["driverId"] = DRIVER_ID;
  doc["alcoholLevel"] = alcoholLevel;
  doc["heartRate"] = 0;        // Not using heart rate sensor
  doc["temperature"] = 0;      // Not using temperature sensor
  doc["timestamp"] = millis();
  doc["status"] = status;
  doc["result"] = result;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.println("📋 Payload: " + jsonString);
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.printf("✅ Server Response (%d): %s\n", httpResponseCode, response.c_str());
    
    // Parse response for engine control
    DynamicJsonDocument responseDoc(512);
    deserializeJson(responseDoc, response);
    
    String engineAction = responseDoc["engineAction"];
    bool success = responseDoc["success"];
    
    if (success) {
      Serial.println("🎉 Data successfully sent to dashboard!");
      if (engineAction == "LOCKED") {
        Serial.println("🔒 Engine would be LOCKED due to alcohol detection");
      } else {
        Serial.println("🔓 Engine remains UNLOCKED - safe to drive");
      }
    }
    
  } else {
    Serial.printf("❌ HTTP Error: %d\n", httpResponseCode);
    Serial.println("🔧 Check server connection and IP address");
  }
  
  http.end();
}

void blinkLED(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, LOW);
    delay(200);
    digitalWrite(LED_PIN, HIGH);
    delay(200);
  }
}

// Print system info every 30 seconds
void printSystemInfo() {
  static unsigned long lastInfo = 0;
  
  if (millis() - lastInfo >= 30000) {
    Serial.println("\n📊 System Status:");
    Serial.printf("🕐 Uptime: %lu seconds\n", millis() / 1000);
    Serial.printf("📶 WiFi Signal: %d dBm\n", WiFi.RSSI());
    Serial.printf("💾 Free Heap: %d bytes\n", ESP.getFreeHeap());
    Serial.printf("🍺 Last Reading: %.3f%% BAC\n", alcoholLevel);
    Serial.println();
    
    lastInfo = millis();
  }
}