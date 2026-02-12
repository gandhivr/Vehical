/*
 * Vraj's Smart Alcohol Monitor - Continuous Monitoring System
 * Features:
 * - No firing system - driver never gets permanently blocked
 * - Continuous ESP32 monitoring - always works
 * - Auto-lock when alcohol detected (raw ≥ 1000)
 * - Auto-unlock when fresh air detected (raw ≤ 500)
 * - Admin notifications for all incidents
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Vraj's WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration
const char* serverURL = "http://10.149.32.121:3000";

// Pin definitions
#define MQ3_PIN 34              // MQ-3 sensor on GPIO34
#define BUILTIN_LED 2           // Built-in LED
#define BOOT_BUTTON 0           // Built-in button

// Configuration - SMART DETECTION SYSTEM
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const int ALCOHOL_THRESHOLD = 1000;    // Lock engine when raw ≥ 1000
const int FRESH_AIR_THRESHOLD = 500;   // Unlock engine when raw ≤ 500
const int WARNING_THRESHOLD = 700;     // Warning level
const int SAMPLE_SIZE = 5;
const int MEASUREMENT_INTERVAL = 3000; // 3 seconds
const int WARMUP_TIME = 30000;         // 30 seconds warm-up time

// Variables
int rawSensorValue = 0;
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;
unsigned long systemStartTime = 0;
bool isWarmedUp = false;
String lastEngineStatus = "UNKNOWN";

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  // Startup sequence
  Serial.println("\n================================");
  Serial.println("🧠 VRAJ'S SMART ALCOHOL MONITOR");
  Serial.println("================================");
  Serial.println("🚀 SMART FEATURES:");
  Serial.println("   ✅ Continuous monitoring - never stops");
  Serial.println("   ✅ No firing system - driver always active");
  Serial.println("   🔒 Auto-lock when drunk (raw ≥ 1000)");
  Serial.println("   🔓 Auto-unlock when sober (raw ≤ 500)");
  Serial.println("   📱 Admin notifications for all incidents");
  Serial.println("================================");
  Serial.printf("🔧 THRESHOLDS:\n");
  Serial.printf("   🟢 FRESH AIR: Raw ≤ %d (Auto-unlock)\n", FRESH_AIR_THRESHOLD);
  Serial.printf("   🟡 WARNING: Raw %d - %d\n", WARNING_THRESHOLD, ALCOHOL_THRESHOLD-1);
  Serial.printf("   🔴 ALCOHOL: Raw ≥ %d (Auto-lock)\n", ALCOHOL_THRESHOLD);
  Serial.println("================================\n");
  
  // Startup blink
  for(int i = 0; i < 3; i++) {
    digitalWrite(BUILTIN_LED, HIGH);
    delay(300);
    digitalWrite(BUILTIN_LED, LOW);
    delay(300);
  }
  
  // Connect to WiFi
  connectToWiFi();
  
  // Record system start time
  systemStartTime = millis();
  
  // Sensor warm-up
  Serial.println("🔥 Warming up MQ-3 sensor...");
  Serial.println("   ⚠️ IMPORTANT: Sensor readings during warm-up will be IGNORED");
  Serial.println("   Please wait 30 seconds for stable readings");
  
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Countdown: %d seconds (Ignoring high readings)\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  isWarmedUp = true;
  Serial.println("\n✅ Warm-up Complete! Sensor Ready!");
  Serial.println("🧠 SMART SYSTEM ACTIVE:");
  Serial.println("   📡 Continuous monitoring enabled");
  Serial.println("   🔄 Auto lock/unlock system active");
  Serial.println("   📱 Admin notifications enabled");
  Serial.println();
}

void loop() {
  // Check if sensor is warmed up
  if (!isWarmedUp) {
    unsigned long elapsedTime = millis() - systemStartTime;
    if (elapsedTime < WARMUP_TIME) {
      // Still warming up - ignore readings
      delay(1000);
      return;
    } else {
      isWarmedUp = true;
      Serial.println("✅ Sensor warm-up complete - Starting measurements");
    }
  }
  
  // Automatic measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performSmartAlcoholDetection();
    lastMeasurement = millis();
  }
  
  // Manual test button
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50);
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST - Button pressed");
      performSmartAlcoholDetection();
      delay(1000);
    }
  }
  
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

void performSmartAlcoholDetection() {
  Serial.println("🧠 Smart Alcohol Detection...");
  
  // Read raw sensor values
  rawSensorValue = readRawSensorValue();
  
  // Safety check: If sensor reads extremely high (>3000), it might be warming up
  if (rawSensorValue > 3000) {
    Serial.println("⚠️ WARNING: Sensor reading too high (>3000) - Possible warm-up");
    Serial.println("   Skipping this reading...");
    return;
  }
  
  // Convert to BAC for dashboard
  float voltage = (rawSensorValue / 4095.0) * 3.3;
  alcoholLevel = (voltage - 0.3) * 0.6;
  if (alcoholLevel < 0.0) {
    alcoholLevel = 0.0;
  }
  
  // Display readings
  Serial.printf("📊 Raw Sensor Value: %d\n", rawSensorValue);
  Serial.printf("⚡ Voltage: %.3fV\n", voltage);
  Serial.printf("🍺 Calculated BAC: %.3f%%\n", alcoholLevel);
  
  // Smart detection logic
  String status = "SAFE";
  String result = "PASS";
  String expectedAction = "UNLOCKED";
  
  if (rawSensorValue >= ALCOHOL_THRESHOLD) {
    status = "DRUNK_DETECTED";
    result = "FAIL";
    expectedAction = "LOCKED";
    Serial.printf("🚨 ALCOHOL DETECTED: Raw %d ≥ %d (THRESHOLD)\n", rawSensorValue, ALCOHOL_THRESHOLD);
    Serial.println("🔒 ENGINE WILL BE LOCKED!");
    blinkAlert(8, 150); // Fast danger blinks
    
  } else if (rawSensorValue <= FRESH_AIR_THRESHOLD) {
    status = "SAFE";
    result = "PASS";
    expectedAction = "UNLOCKED";
    Serial.printf("🌬️ FRESH AIR DETECTED: Raw %d ≤ %d (FRESH AIR)\n", rawSensorValue, FRESH_AIR_THRESHOLD);
    Serial.println("🔓 ENGINE WILL BE UNLOCKED!");
    blinkSuccess();
    
  } else if (rawSensorValue >= WARNING_THRESHOLD) {
    status = "WARNING";
    result = "PASS";
    expectedAction = "MAINTAIN"; // Keep current state
    Serial.printf("⚠️ WARNING LEVEL: Raw %d ≥ %d (Warning)\n", rawSensorValue, WARNING_THRESHOLD);
    Serial.println("🟡 Monitoring continues...");
    blinkAlert(3, 400); // Slow warning blinks
    
  } else {
    status = "SAFE";
    result = "PASS";
    expectedAction = "MAINTAIN"; // Keep current state
    Serial.printf("✅ SAFE LEVEL: Raw %d < %d (Safe)\n", rawSensorValue, WARNING_THRESHOLD);
    Serial.println("🟢 Normal operation");
    digitalWrite(BUILTIN_LED, HIGH);
  }
  
  // Send to smart detection system
  sendToSmartSystem(status, result, expectedAction);
  
  Serial.println("─────────────────────────────");
}

int readRawSensorValue() {
  long totalReading = 0;
  
  Serial.print("📈 Raw readings: ");
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    int reading = analogRead(MQ3_PIN);
    totalReading += reading;
    Serial.printf("%d ", reading);
    delay(50);
  }
  Serial.println();
  
  int avgReading = totalReading / SAMPLE_SIZE;
  Serial.printf("📊 Average Raw: %d\n", avgReading);
  
  return avgReading;
}

void sendToSmartSystem(String status, String result, String expectedAction) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi - skipping upload");
    return;
  }
  
  Serial.println("📤 Sending to Smart Detection System...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/smart-sensors/smart-data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  // Create JSON payload for smart system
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
  
  Serial.println("📋 Smart Data: " + payload);
  
  int responseCode = http.POST(payload);
  
  if (responseCode > 0) {
    String response = http.getString();
    Serial.printf("✅ Smart Response (%d): %s\n", responseCode, response.c_str());
    
    if (responseCode == 200) {
      // Parse response to get actual engine action
      DynamicJsonDocument responseDoc(1024);
      deserializeJson(responseDoc, response);
      
      String actualEngineAction = responseDoc["engineAction"];
      String driverStatus = responseDoc["driverStatus"];
      
      Serial.println("🧠 SMART SYSTEM RESPONSE:");
      Serial.printf("   🔧 Engine Action: %s\n", actualEngineAction.c_str());
      Serial.printf("   👤 Driver Status: %s\n", driverStatus.c_str());
      Serial.println("   ✅ Continuous monitoring active");
      Serial.println("   📱 Admin notified if needed");
      
      // Update LED based on engine status
      if (actualEngineAction == "LOCKED") {
        blinkAlert(5, 200);
      } else {
        blinkSuccess();
      }
      
      lastEngineStatus = actualEngineAction;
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
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(100);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(100);
  }
}