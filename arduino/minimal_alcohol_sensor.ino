/*
 * Minimal Alcohol Sensor - ESP32 + MQ-3 Only
 * Just alcohol sensor and ESP32 - sends data to web dashboard
 * Uses built-in LED for status indication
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
#define MQ3_PIN A0              // MQ-3 alcohol sensor (only sensor needed)
#define BUILTIN_LED 2           // Built-in LED on ESP32
#define BOOT_BUTTON 0           // Built-in BOOT button

// Configuration
const String VEHICLE_ID = "VH001";
const String DRIVER_ID = "DR001";
const float ALCOHOL_THRESHOLD = 0.08;
const int SAMPLE_SIZE = 5;           // Reduced for faster readings
const int MEASUREMENT_INTERVAL = 3000; // 3 seconds between readings

// Variables
float alcoholLevel = 0.0;
unsigned long lastMeasurement = 0;

void setup() {
  Serial.begin(115200);
  
  // Initialize built-in LED
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  // Startup blink
  for(int i = 0; i < 5; i++) {
    digitalWrite(BUILTIN_LED, HIGH);
    delay(200);
    digitalWrite(BUILTIN_LED, LOW);
    delay(200);
  }
  
  // Connect to WiFi
  connectToWiFi();
  
  Serial.println("================================");
  Serial.println("🍺 MINIMAL ALCOHOL MONITOR");
  Serial.println("================================");
  Serial.println("Hardware: ESP32 + MQ-3 sensor only");
  Serial.println("Press BOOT button for manual test");
  Serial.println("Auto readings every 3 seconds");
  Serial.println("Built-in LED shows status");
  Serial.println();
  
  // Sensor warm-up
  Serial.println("🔥 Warming up MQ-3 sensor...");
  Serial.println("   Please wait 30 seconds for stable readings");
  
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Warm-up: %d seconds remaining\r", i);
    digitalWrite(BUILTIN_LED, i % 2); // Blink during warm-up
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH); // Solid LED when ready
  Serial.println("\n✅ Sensor ready!");
  Serial.println();
}

void loop() {
  // Automatic measurement every 3 seconds
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performAlcoholTest();
    lastMeasurement = millis();
  }
  
  // Manual test with BOOT button
  if (digitalRead(BOOT_BUTTON) == LOW) {
    delay(50); // Debounce
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST - Button pressed");
      performAlcoholTest();
      delay(1000);
    }
  }
  
  delay(100);
}

void connectToWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("🌐 Connecting to WiFi");
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    digitalWrite(BUILTIN_LED, !digitalRead(BUILTIN_LED)); // Blink while connecting
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    digitalWrite(BUILTIN_LED, HIGH); // Solid LED when connected
    Serial.println();
    Serial.println("✅ WiFi Connected!");
    Serial.printf("📡 IP: %s\n", WiFi.localIP().toString().c_str());
    Serial.printf("🌐 Server: %s\n", serverURL);
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection failed!");
    Serial.println("🔧 Check your WiFi credentials");
    // Continue anyway for testing
  }
  Serial.println();
}

void performAlcoholTest() {
  Serial.println("🧪 Reading MQ-3 sensor...");
  
  // Read alcohol level
  alcoholLevel = readAlcoholLevel();
  
  // Show result
  Serial.printf("🍺 Alcohol: %.3f%% BAC\n", alcoholLevel);
  
  // Determine status and LED indication
  String status = "SAFE";
  String result = "PASS";
  
  if (alcoholLevel >= ALCOHOL_THRESHOLD) {
    status = "DRUNK";
    result = "FAIL";
    Serial.println("🚨 DANGER: Alcohol above threshold!");
    Serial.println("🔒 Engine would be LOCKED");
    blinkLED(10, 100); // Fast blink for danger
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️  WARNING: Approaching threshold");
    blinkLED(3, 300); // Slow blink for warning
  } else {
    Serial.println("✅ SAFE: OK to drive");
    digitalWrite(BUILTIN_LED, HIGH); // Solid LED for safe
  }
  
  // Send to dashboard
  sendDataToServer(status, result);
  
  Serial.println("─────────────────────────");
}

float readAlcoholLevel() {
  long totalReading = 0;
  
  // Take samples
  Serial.print("📊 Readings: ");
  for (int i = 0; i < SAMPLE_SIZE; i++) {
    int reading = analogRead(MQ3_PIN);
    totalReading += reading;
    Serial.printf("%d ", reading);
    delay(50);
  }
  Serial.println();
  
  int avgReading = totalReading / SAMPLE_SIZE;
  Serial.printf("📈 Average: %d\n", avgReading);
  
  // Convert to voltage
  float voltage = (avgReading / 4095.0) * 3.3;
  Serial.printf("⚡ Voltage: %.2fV\n", voltage);
  
  // Convert to BAC (simple calibration)
  float bac = 0.0;
  if (voltage > 0.5) {  // Baseline voltage in clean air
    bac = (voltage - 0.5) * 0.4; // Conversion factor
  }
  
  return max(0.0f, bac);
}

void sendDataToServer(String status, String result) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi - skipping upload");
    return;
  }
  
  Serial.println("📤 Sending to dashboard...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/sensors/data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000); // 5 second timeout
  
  // Simple JSON payload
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
    
    // Quick LED feedback
    if (responseCode == 200) {
      blinkLED(2, 100); // Quick success blink
    }
  } else {
    Serial.printf("❌ HTTP Error: %d\n", responseCode);
    Serial.println("🔧 Check server and network");
  }
  
  http.end();
}

void blinkLED(int times, int delayMs) {
  for (int i = 0; i < times; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(delayMs);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(delayMs);
  }
}

// Print status every 15 seconds
void printStatus() {
  static unsigned long lastStatus = 0;
  
  if (millis() - lastStatus >= 15000) {
    Serial.println("\n📊 STATUS UPDATE:");
    Serial.printf("🕐 Uptime: %lu sec\n", millis() / 1000);
    Serial.printf("📶 WiFi: %s (%d dBm)\n", 
                  WiFi.status() == WL_CONNECTED ? "Connected" : "Disconnected",
                  WiFi.RSSI());
    Serial.printf("🍺 Last BAC: %.3f%%\n", alcoholLevel);
    Serial.printf("💾 Free RAM: %d bytes\n", ESP.getFreeHeap());
    Serial.println();
    
    lastStatus = millis();
  }
}