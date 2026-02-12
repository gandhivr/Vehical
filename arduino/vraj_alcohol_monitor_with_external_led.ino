/*
 * Vraj's Smart Alcohol Monitor - WITH EXTERNAL LED
 * 
 * Features:
 * - Built-in LED (GPIO 2) for status indication
 * - EXTERNAL RED LED (GPIO 13) for alcohol alert - BLINKS FAST when alcohol detected
 * - 30 second warm-up period
 * - Auto-lock when alcohol detected (raw ≥ 1000)
 * - Auto-unlock when fresh air detected (raw ≤ 500)
 * - Continuous monitoring 24/7
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration
const char* serverURL = "http://10.149.32.121:3000";

// Pin definitions
#define MQ3_PIN 34              // MQ-3 sensor on GPIO34
#define BUILTIN_LED 2           // Built-in LED (blue)
#define EXTERNAL_LED 13         // EXTERNAL RED LED on GPIO13 ⚠️ CONNECT HERE!
#define BOOT_BUTTON 0           // Built-in button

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
bool alcoholDetected = false;

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(BUILTIN_LED, OUTPUT);
  pinMode(EXTERNAL_LED, OUTPUT);  // ⚠️ EXTERNAL RED LED
  pinMode(BOOT_BUTTON, INPUT_PULLUP);
  
  // Turn off both LEDs initially
  digitalWrite(BUILTIN_LED, LOW);
  digitalWrite(EXTERNAL_LED, LOW);
  
  // Startup sequence
  Serial.println("\n================================");
  Serial.println("🧠 VRAJ'S SMART ALCOHOL MONITOR");
  Serial.println("   WITH EXTERNAL LED ALERT");
  Serial.println("================================");
  Serial.println("🔴 EXTERNAL LED on GPIO 13");
  Serial.println("   Blinks FAST when alcohol detected!");
  Serial.println("================================");
  Serial.printf("🔧 THRESHOLDS:\n");
  Serial.printf("   🟢 FRESH AIR: Raw ≤ %d (Unlock)\n", FRESH_AIR_THRESHOLD);
  Serial.printf("   🟡 WARNING: Raw %d - %d\n", WARNING_THRESHOLD, ALCOHOL_THRESHOLD-1);
  Serial.printf("   🔴 ALCOHOL: Raw ≥ %d (Lock + LED BLINKS)\n", ALCOHOL_THRESHOLD);
  Serial.println("================================\n");
  
  // Test both LEDs
  Serial.println("🔦 Testing LEDs...");
  for(int i = 0; i < 3; i++) {
    digitalWrite(BUILTIN_LED, HIGH);
    digitalWrite(EXTERNAL_LED, HIGH);
    delay(200);
    digitalWrite(BUILTIN_LED, LOW);
    digitalWrite(EXTERNAL_LED, LOW);
    delay(200);
  }
  Serial.println("✅ LED test complete!\n");
  
  // Connect to WiFi
  connectToWiFi();
  
  // Record system start time
  systemStartTime = millis();
  
  // Sensor warm-up
  Serial.println("🔥 Warming up MQ-3 sensor (30 seconds)...");
  for(int i = 30; i > 0; i--) {
    Serial.printf("   Countdown: %d seconds\r", i);
    digitalWrite(BUILTIN_LED, i % 2);
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  isWarmedUp = true;
  Serial.println("\n✅ Sensor Ready! Monitoring started...\n");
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
  
  // Keep external LED blinking if alcohol detected
  if (alcoholDetected) {
    blinkExternalLED();
  }
  
  // Automatic measurement
  if (millis() - lastMeasurement >= MEASUREMENT_INTERVAL) {
    performTest();
    lastMeasurement = millis();
  }
  
  // Manual test button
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
  Serial.println();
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
  
  // Calculate BAC
  float voltage = (rawSensorValue / 4095.0) * 3.3;
  
  if (rawSensorValue < 500) {
    alcoholLevel = (rawSensorValue / 500.0) * 0.05;
  } else if (rawSensorValue < 1000) {
    alcoholLevel = 0.05 + ((rawSensorValue - 500) / 500.0) * 0.05;
  } else if (rawSensorValue < 2000) {
    alcoholLevel = 0.10 + ((rawSensorValue - 1000) / 1000.0) * 0.10;
  } else {
    alcoholLevel = 0.20 + ((rawSensorValue - 2000) / 2000.0) * 0.30;
    if (alcoholLevel > 0.50) alcoholLevel = 0.50;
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
    alcoholDetected = true;  // Set flag to keep LED blinking
    Serial.println("🚨 ALCOHOL DETECTED - ENGINE LOCKED");
    Serial.println("🔴 EXTERNAL LED BLINKING!");
    alertAlcoholDetected();
    
  } else if (rawSensorValue <= FRESH_AIR_THRESHOLD) {
    status = "SAFE";
    result = "PASS";
    alcoholDetected = false;  // Clear flag
    Serial.println("🌬️ FRESH AIR - ENGINE UNLOCKED");
    Serial.println("🟢 EXTERNAL LED OFF");
    alertFreshAir();
    
  } else if (rawSensorValue >= WARNING_THRESHOLD) {
    status = "WARNING";
    result = "PASS";
    Serial.println("⚠️ WARNING LEVEL");
    alertWarning();
    
  } else {
    status = "SAFE";
    result = "PASS";
    alcoholDetected = false;  // Clear flag
    Serial.println("✅ SAFE");
    digitalWrite(EXTERNAL_LED, LOW);  // Turn off external LED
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

// ⚠️ EXTERNAL LED FUNCTIONS

void blinkExternalLED() {
  // Fast blink for alcohol alert
  static unsigned long lastBlink = 0;
  static bool ledState = false;
  
  if (millis() - lastBlink >= 200) {  // Blink every 200ms
    ledState = !ledState;
    digitalWrite(EXTERNAL_LED, ledState);
    lastBlink = millis();
  }
}

void alertAlcoholDetected() {
  // Turn on external LED solid first
  digitalWrite(EXTERNAL_LED, HIGH);
  
  // Blink built-in LED fast
  for (int i = 0; i < 5; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(100);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(100);
  }
  
  // External LED will keep blinking in loop()
}

void alertFreshAir() {
  // Turn off external LED
  digitalWrite(EXTERNAL_LED, LOW);
  
  // Blink built-in LED slow
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(200);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(200);
  }
}

void alertWarning() {
  // Blink external LED slowly for warning
  for (int i = 0; i < 3; i++) {
    digitalWrite(EXTERNAL_LED, HIGH);
    delay(300);
    digitalWrite(EXTERNAL_LED, LOW);
    delay(300);
  }
}
