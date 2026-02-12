/*
 * Vraj's Simple Alcohol Monitor - No External Libraries Needed
 * ESP32 + MQ-3 Sensor - Works without ArduinoJson
 */

#include <WiFi.h>
#include <HTTPClient.h>

// Vraj's WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Eam@123F";

// Server configuration
const char* serverURL = "http://10.27.132.121:3000";

// Pin definitions
#define MQ3_PIN A0              // MQ-3 alcohol sensor
#define BUILTIN_LED 2           // Built-in LED
#define BOOT_BUTTON 0           // Built-in button

// Configuration
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const float ALCOHOL_THRESHOLD = 0.08;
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
  Serial.println("Network: Vraj's M35");
  Serial.println("Server: 10.27.132.121:3000");
  Serial.println("Libraries: WiFi + HTTPClient only");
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
    Serial.printf("   Countdown: %d seconds remaining\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  Serial.println("\n✅ System ready!");
  Serial.println("📋 Instructions:");
  Serial.println("   - Auto readings every 3 seconds");
  Serial.println("   - Press BOOT button for manual test");
  Serial.println("   - Breathe on sensor to test");
  Serial.println("   - Check dashboard at http://10.27.132.121:3000");
  Serial.println();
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
  
  // Status update every 20 seconds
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
    Serial.printf("🖥️  Server: %s\n", serverURL);
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection failed!");
    Serial.println("🔧 Check WiFi settings and try again");
  }
  Serial.println();
}

void performAlcoholTest() {
  Serial.println("🧪 Reading alcohol sensor...");
  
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
    blinkAlert(10, 100); // Fast danger blinks
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️  WARNING: Approaching limit");
    blinkAlert(3, 300); // Slow warning blinks
  } else {
    Serial.println("✅ SAFE: No alcohol detected");
    digitalWrite(BUILTIN_LED, HIGH); // Solid for safe
  }
  
  // Send to dashboard
  sendToDashboard(status, result);
  
  Serial.println("─────────────────────────────");
}

float readAlcoholLevel() {
  long totalReading = 0;
  
  Serial.print("📊 Readings: ");
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    int reading = analogRead(MQ3_PIN);
    totalReading += reading;
    Serial.printf("%d ", reading);
    delay(50);
  }
  Serial.println();
  
  int avgReading = totalReading / SAMPLE_SIZE;
  float voltage = (avgReading / 4095.0) * 3.3;
  
  Serial.printf("📈 Average: %d (%.2fV)\n", avgReading, voltage);
  
  // Convert to BAC
  float bac = 0.0;
  if (voltage > 0.5) {
    bac = (voltage - 0.5) * 0.4;
  }
  
  return max(0.0f, bac);
}

void sendToDashboard(String status, String result) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi - skipping upload");
    return;
  }
  
  Serial.println("📤 Sending to dashboard...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/sensors/data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  // Create JSON manually (no library needed)
  String payload = "{";
  payload += "\"vehicleId\":\"" + VEHICLE_ID + "\",";
  payload += "\"driverId\":\"" + DRIVER_ID + "\",";
  payload += "\"alcoholLevel\":" + String(alcoholLevel, 3) + ",";
  payload += "\"heartRate\":0,";
  payload += "\"temperature\":0,";
  payload += "\"timestamp\":" + String(millis());
  payload += "}";
  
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
    Serial.println("🔧 Check server connection");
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
    Serial.printf("💾 Free RAM: %d bytes\n", ESP.getFreeHeap());
    Serial.println();
    
    lastStatus = millis();
  }
}