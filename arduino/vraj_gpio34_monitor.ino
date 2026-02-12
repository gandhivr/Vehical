/*
 * Vraj's Alcohol Monitor - Fixed for GPIO34
 * ESP32 + MQ-3 Sensor connected to GPIO34
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Vraj's WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration
const char* serverURL = "http://10.27.132.121:3000";

// Pin definitions - FIXED FOR GPIO34
#define MQ3_PIN 34              // MQ-3 sensor on GPIO34 (not A0/GPIO36)
#define BUILTIN_LED 2           // Built-in LED
#define BOOT_BUTTON 0           // Built-in button

// Configuration
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const float ALCOHOL_THRESHOLD = 0.010;  // Very strict - lock at 0.010% BAC
const int SAMPLE_SIZE = 5;
const int MEASUREMENT_INTERVAL = 3000; // 3 seconds

// Variables
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  // Startup sequence
  Serial.println("\n================================");
  Serial.println("🍺 VRAJ'S ALCOHOL MONITOR");
  Serial.println("================================");
  Serial.println("Hardware: ESP32 + MQ-3 sensor");
  Serial.println("Sensor Pin: GPIO34 (FIXED)");
  Serial.println("Network: Vraj's M35");
  Serial.println("Server: 10.27.132.121:3000");
  Serial.println("================================\n");
  
  // Startup blink
  for(int i = 0; i < 5; i++) {
    digitalWrite(BUILTIN_LED, HIGH);
    delay(200);
    digitalWrite(BUILTIN_LED, LOW);
    delay(200);
  }
  
  // Connect to WiFi
  connectToWiFi();
  
  // Sensor warm-up
  Serial.println("🔥 Warming up MQ-3 sensor on GPIO34...");
  Serial.println("   Please wait 30 seconds for stable readings");
  
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Countdown: %d seconds\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  Serial.println("\n✅ System ready!");
  Serial.println("📋 Wiring Check:");
  Serial.println("   ESP32 3.3V → MQ-3 VCC");
  Serial.println("   ESP32 GND  → MQ-3 GND");
  Serial.println("   ESP32 GPIO34 → MQ-3 A0");
  Serial.println();
  Serial.println("🧪 Testing sensor...");
  
  // Test sensor immediately
  testSensorReading();
}

void loop() {
  // Automatic measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performAlcoholTest();
    lastMeasurement = millis();
  }
  
  // Manual test button
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50);
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST - Button pressed");
      performAlcoholTest();
      delay(1000);
    }
  }
  
  // Status update
  printStatus();
  
  delay(100);
}

void connectToWiFi() {
  Serial.println("🌐 Connecting to Vraj's M35...");
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    digitalWrite(BUILTIN_LED, !digitalRead(BUILTIN_LED));
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    digitalWrite(BUILTIN_LED, HIGH);
    Serial.println();
    Serial.println("✅ Connected to Vraj's WiFi!");
    Serial.printf("📡 ESP32 IP: %s\n", WiFi.localIP().toString().c_str());
    Serial.printf("📶 Signal: %d dBm\n", WiFi.RSSI());
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection failed!");
  }
  Serial.println();
}

void testSensorReading() {
  Serial.println("📊 Testing GPIO34 sensor reading...");
  
  for(int i = 0; i < 5; i++) {
    int rawReading = analogRead(MQ3_PIN);
    float voltage = (rawReading / 4095.0) * 3.3;
    
    Serial.printf("   Test %d: Raw=%d, Voltage=%.3fV\n", i+1, rawReading, voltage);
    delay(500);
  }
  
  Serial.println("💡 If all readings are 0, check wiring!");
  Serial.println("💡 If readings change when you breathe on sensor, it's working!");
  Serial.println();
}

void performAlcoholTest() {
  Serial.println("🧪 Reading MQ-3 on GPIO34...");
  
  // Read sensor
  alcoholLevel = readAlcoholLevel();
  
  // Display result
  Serial.printf("🍺 Alcohol Level: %.3f%% BAC\n", alcoholLevel);
  
  // Determine status
  String status = "SAFE";
  String result = "PASS";
  
  if (alcoholLevel >= ALCOHOL_THRESHOLD) {
    status = "DRUNK";
    result = "FAIL";
    Serial.println("🚨 DANGER: Alcohol above threshold!");
    Serial.println("🔒 Engine would be LOCKED");
    blinkAlert(10, 100);
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️  WARNING: Approaching limit");
    blinkAlert(3, 300);
  } else {
    Serial.println("✅ SAFE: No alcohol detected");
    digitalWrite(BUILTIN_LED, HIGH);
  }
  
  // Send to dashboard
  sendToDashboard(status, result);
  
  Serial.println("─────────────────────────────");
}

float readAlcoholLevel() {
  long totalReading = 0;
  
  Serial.print("📊 GPIO34 readings: ");
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    int reading = analogRead(MQ3_PIN);  // Reading from GPIO34
    totalReading += reading;
    Serial.printf("%d ", reading);
    delay(50);
  }
  Serial.println();
  
  int avgReading = totalReading / SAMPLE_SIZE;
  float voltage = (avgReading / 4095.0) * 3.3;
  
  Serial.printf("📈 Average: %d (%.3fV)\n", avgReading, voltage);
  
  // Convert to BAC - More sensitive calibration
  float bac = 0.0;
  if (voltage > 0.3) {  // Lower baseline for more sensitivity
    bac = (voltage - 0.3) * 0.6; // Higher sensitivity factor
  }
  
  return max(0.0f, bac);
}

void sendToDashboard(String status, String result) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi - skipping upload");
    return;
  }
  
  Serial.println("📤 Sending to Vraj's dashboard...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/sensors/data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  // Create JSON payload
  DynamicJsonDocument doc(512);
  doc["vehicleId"] = VEHICLE_ID;
  doc["driverId"] = DRIVER_ID;
  doc["alcoholLevel"] = alcoholLevel;
  doc["heartRate"] = 0;
  doc["temperature"] = 0;
  doc["timestamp"] = millis();
  
  String payload;
  serializeJson(doc, payload);
  
  Serial.println("📋 Data: " + payload);
  
  int responseCode = http.POST(payload);
  
  if (responseCode > 0) {
    String response = http.getString();
    Serial.printf("✅ Response (%d): %s\n", responseCode, response.c_str());
    
    if (responseCode == 200) {
      Serial.println("🎉 Data sent to Vraj's dashboard!");
      blinkSuccess();
    }
  } else {
    Serial.printf("❌ HTTP Error: %d\n", responseCode);
  }
  
  http.end();
}

void blinkAlert(int times, int delayMs) {
  for (int i = 0; i < times; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(delayMs);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(delayMs);
  }
}

void blinkSuccess() {
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(100);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(100);
  }
}

void printStatus() {
  static unsigned long lastStatus = 0;
  
  if (millis() - lastStatus >= 20000) {
    Serial.println("\n📊 VRAJ'S SYSTEM STATUS:");
    Serial.printf("🕐 Uptime: %lu seconds\n", millis() / 1000);
    Serial.printf("📶 WiFi: %s\n", WiFi.status() == WL_CONNECTED ? "Connected" : "Disconnected");
    Serial.printf("🍺 BAC Level: %.3f%%\n", alcoholLevel);
    Serial.printf("🔌 Sensor Pin: GPIO34\n");
    Serial.printf("💾 Free RAM: %d bytes\n", ESP.getFreeHeap());
    Serial.println();
    
    lastStatus = millis();
  }
}