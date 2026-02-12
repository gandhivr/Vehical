/*
 * Vraj's Raw Threshold Monitor
 * Engine locks when raw sensor value > 1000
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Vraj's WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration
const char* serverURL = "http://10.27.132.121:3000";

// Pin definitions
#define MQ3_PIN 34              // MQ-3 sensor on GPIO34
#define BUILTIN_LED 2           // Built-in LED
#define BOOT_BUTTON 0           // Built-in button

// Configuration - RAW THRESHOLD SYSTEM
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const int RAW_THRESHOLD = 1000;     // Lock engine when raw value > 1000
const int WARNING_THRESHOLD = 700;  // Warning when raw value > 700
const int SAMPLE_SIZE = 5;
const int MEASUREMENT_INTERVAL = 3000; // 3 seconds

// Variables
int rawSensorValue = 0;
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  // Startup sequence
  Serial.println("\n================================");
  Serial.println("🍺 VRAJ'S RAW THRESHOLD MONITOR");
  Serial.println("================================");
  Serial.println("Hardware: ESP32 + MQ-3 sensor");
  Serial.println("Sensor Pin: GPIO34");
  Serial.println("RAW THRESHOLD SYSTEM:");
  Serial.printf("  🟢 SAFE: Raw < %d\n", WARNING_THRESHOLD);
  Serial.printf("  🟡 WARNING: Raw %d - %d\n", WARNING_THRESHOLD, RAW_THRESHOLD-1);
  Serial.printf("  🔴 LOCK ENGINE: Raw >= %d\n", RAW_THRESHOLD);
  Serial.println("Network: Vraj's M35");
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
  Serial.println("🔥 Warming up MQ-3 sensor...");
  Serial.println("   Please wait 30 seconds for stable readings");
  
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Countdown: %d seconds\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  Serial.println("\n✅ System ready!");
  Serial.println("📋 Testing Instructions:");
  Serial.println("   - Watch raw sensor values");
  Serial.println("   - Engine locks when raw >= 1000");
  Serial.println("   - Press BOOT button for manual test");
  Serial.println();
  
  // Test sensor immediately
  testRawSensor();
}

void loop() {
  // Automatic measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performRawThresholdTest();
    lastMeasurement = millis();
  }
  
  // Manual test button
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50);
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST - Button pressed");
      performRawThresholdTest();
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

void testRawSensor() {
  Serial.println("📊 Testing raw sensor readings...");
  
  for(int i = 0; i < 5; i++) {
    int reading = analogRead(MQ3_PIN);
    float voltage = (reading / 4095.0) * 3.3;
    
    Serial.printf("   Test %d: Raw=%d, Voltage=%.3fV\n", i+1, reading, voltage);
    delay(500);
  }
  
  Serial.println("💡 Watch for raw values to go above 1000!");
  Serial.println();
}

void performRawThresholdTest() {
  Serial.println("🧪 Reading raw sensor values...");
  
  // Read raw sensor values
  rawSensorValue = readRawSensorValue();
  
  // Convert to BAC for dashboard (optional)
  float voltage = (rawSensorValue / 4095.0) * 3.3;
  alcoholLevel = max(0.0f, (voltage - 0.3) * 0.6);
  
  // Display readings
  Serial.printf("📊 Raw Sensor Value: %d\n", rawSensorValue);
  Serial.printf("⚡ Voltage: %.3fV\n", voltage);
  Serial.printf("🍺 Calculated BAC: %.3f%%\n", alcoholLevel);
  
  // Determine status based on RAW VALUES
  String status = "SAFE";
  String result = "PASS";
  bool lockEngine = false;
  
  if (rawSensorValue >= RAW_THRESHOLD) {
    status = "DRUNK";
    result = "FAIL";
    lockEngine = true;
    Serial.printf("🚨 DANGER: Raw value %d >= %d (THRESHOLD)\n", rawSensorValue, RAW_THRESHOLD);
    Serial.println("🔒 ENGINE LOCKED!");
    blinkAlert(10, 100); // Fast danger blinks
  } else if (rawSensorValue >= WARNING_THRESHOLD) {
    status = "WARNING";
    result = "PASS";
    Serial.printf("⚠️  WARNING: Raw value %d >= %d (Warning level)\n", rawSensorValue, WARNING_THRESHOLD);
    Serial.println("🟡 Approaching threshold");
    blinkAlert(3, 300); // Slow warning blinks
  } else {
    Serial.printf("✅ SAFE: Raw value %d < %d (Safe level)\n", rawSensorValue, WARNING_THRESHOLD);
    Serial.println("🟢 Engine remains unlocked");
    digitalWrite(BUILTIN_LED, HIGH); // Solid for safe
  }
  
  // Send to dashboard
  sendToDashboard(status, result, lockEngine);
  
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

void sendToDashboard(String status, String result, bool lockEngine) {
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
  doc["rawSensorValue"] = rawSensorValue;  // Include raw value
  doc["heartRate"] = 0;
  doc["temperature"] = 0;
  doc["timestamp"] = millis();
  doc["status"] = status;
  doc["result"] = result;
  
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
    Serial.println("\n📊 VRAJ'S RAW THRESHOLD STATUS:");
    Serial.printf("🕐 Uptime: %lu seconds\n", millis() / 1000);
    Serial.printf("📶 WiFi: %s\n", WiFi.status() == WL_CONNECTED ? "Connected" : "Disconnected");
    Serial.printf("📊 Current Raw Value: %d\n", rawSensorValue);
    Serial.printf("🎯 Lock Threshold: %d\n", RAW_THRESHOLD);
    Serial.printf("⚠️  Warning Threshold: %d\n", WARNING_THRESHOLD);
    Serial.printf("🍺 BAC Level: %.3f%%\n", alcoholLevel);
    Serial.printf("💾 Free RAM: %d bytes\n", ESP.getFreeHeap());
    Serial.println();
    
    lastStatus = millis();
  }
}