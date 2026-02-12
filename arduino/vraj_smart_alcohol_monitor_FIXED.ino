/*
 * Vraj's Smart Alcohol Monitor - FIXED VERSION
 * Features:
 * - 30 second warm-up period (ignores high readings)
 * - Auto-lock when alcohol detected (raw ≥ 1000)
 * - Auto-unlock when fresh air detected (raw ≤ 500)
 * - Skips readings >3000 (sensor warm-up protection)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration - UPDATED IP
const char* serverURL = "http://10.248.255.121:3000";

// Pin definitions
#define MQ3_PIN 34
#define BUILTIN_LED 2
#define BOOT_BUTTON 0

// Configuration
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const int ALCOHOL_THRESHOLD = 1000;
const int FRESH_AIR_THRESHOLD = 500;
const int WARNING_THRESHOLD = 700;
const int SAMPLE_SIZE = 5;
const int MEASUREMENT_INTERVAL = 3000;
const int WARMUP_TIME = 30000;

// Variables
int rawSensorValue = 0;
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;
unsigned long systemStartTime = 0;
bool isWarmedUp = false;

void setup() {
  Serial.begin(115200);
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  Serial.println("\n🧠 VRAJ'S SMART ALCOHOL MONITOR");
  Serial.println("================================");
  
  // Connect WiFi
  connectToWiFi();
  
  // Record start time
  systemStartTime = millis();
  
  // Warm-up countdown
  Serial.println("🔥 Warming up sensor (30 seconds)...");
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Countdown: %d seconds\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  isWarmedUp = true;
  Serial.println("\n✅ Sensor Ready!");
  Serial.println();
}

void loop() {
  // Check warm-up
  if (!isWarmedUp) {
    if (millis() - systemStartTime < WARMUP_TIME) {
      delay(1000);
      return;
    }
    isWarmedUp = true;
  }
  
  // Auto measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performTest();
    lastMeasurement = millis();
  }
  
  // Manual button
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50);
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST");
      performTest();
      delay(1000);
    }
  }
  
  delay(100);
}

void connectToWiFi() {
  Serial.println("🌐 Connecting to WiFi...");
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
    Serial.println("✅ WiFi Connected!");
    Serial.printf("📡 IP: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\n❌ WiFi Failed!");
  }
}

void performTest() {
  Serial.println("🧠 Testing...");
  
  // Read sensor
  rawSensorValue = readSensor();
  
  // Skip if too high (warm-up)
  if (rawSensorValue > 3000) {
    Serial.println("⚠️ Reading too high (>3000) - Skipping");
    return;
  }
  
  // Calculate BAC - Proper mapping for MQ-3 sensor
  // Map raw value (0-4095) to alcohol percentage (0-0.5%)
  // This gives meaningful values for display
  float voltage = (rawSensorValue / 4095.0) * 3.3;
  
  // Convert raw value to alcohol percentage
  // Raw 0-500 = 0-0.05% (fresh air to safe)
  // Raw 500-1000 = 0.05-0.10% (safe to threshold)
  // Raw 1000-2000 = 0.10-0.20% (alcohol detected)
  // Raw 2000+ = 0.20%+ (high alcohol)
  
  if (rawSensorValue < 500) {
    // Fresh air range: 0-0.05%
    alcoholLevel = (rawSensorValue / 500.0) * 0.05;
  } else if (rawSensorValue < 1000) {
    // Safe to warning range: 0.05-0.10%
    alcoholLevel = 0.05 + ((rawSensorValue - 500) / 500.0) * 0.05;
  } else if (rawSensorValue < 2000) {
    // Alcohol detected range: 0.10-0.20%
    alcoholLevel = 0.10 + ((rawSensorValue - 1000) / 1000.0) * 0.10;
  } else {
    // High alcohol: 0.20%+
    alcoholLevel = 0.20 + ((rawSensorValue - 2000) / 2000.0) * 0.30;
    if (alcoholLevel > 0.50) alcoholLevel = 0.50; // Cap at 0.5%
  }
  
  if (alcoholLevel < 0.0) alcoholLevel = 0.0;
  
  Serial.printf("📊 Raw: %d\n", rawSensorValue);
  Serial.printf("🍺 BAC: %.3f%%\n", alcoholLevel);
  
  // Determine status
  String status = "SAFE";
  String result = "PASS";
  
  if (rawSensorValue >= ALCOHOL_THRESHOLD) {
    status = "DRUNK_DETECTED";
    result = "FAIL";
    Serial.println("🚨 ALCOHOL DETECTED - ENGINE LOCKED");
    blinkFast();
  } else if (rawSensorValue <= FRESH_AIR_THRESHOLD) {
    status = "SAFE";
    result = "PASS";
    Serial.println("🌬️ FRESH AIR - ENGINE UNLOCKED");
    blinkSlow();
  } else if (rawSensorValue >= WARNING_THRESHOLD) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️ WARNING LEVEL");
  } else {
    Serial.println("✅ SAFE");
  }
  
  // Send to server
  sendData(status, result);
  Serial.println("─────────────────");
}

int readSensor() {
  long total = 0;
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    total += analogRead(MQ3_PIN);
    delay(50);
  }
  return total / SAMPLE_SIZE;
}

void sendData(String status, String result) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi");
    return;
  }
  
  Serial.println("📤 Sending...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/smart-sensors/smart-data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  DynamicJsonDocument doc(512);
  doc["vehicleId"] = VEHICLE_ID;
  doc["driverId"] = DRIVER_ID;
  doc["alcoholLevel"] = alcoholLevel;
  doc["rawSensorValue"] = rawSensorValue;
  doc["heartRate"] = 0;
  doc["temperature"] = 0;
  doc["timestamp"] = millis();
  doc["smartDetection"] = true;
  
  String payload;
  serializeJson(doc, payload);
  
  int code = http.POST(payload);
  
  if (code > 0) {
    Serial.printf("✅ Response: %d\n", code);
    if (code == 200) {
      String response = http.getString();
      Serial.println(response);
    }
  } else {
    Serial.printf("❌ HTTP Error: %d\n", code);
  }
  
  http.end();
}

void blinkFast() {
  for (int i = 0; i < 5; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(100);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(100);
  }
}

void blinkSlow() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(200);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(200);
  }
}
