/*
 * Vraj's Alcohol Monitor - ESP32 + MQ-3 Sensor
 * Customized for Vraj's WiFi network
 * Sends data to web dashboard
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Vraj's WiFi credentials
const char* ssid = "Vraj's M35";
const char* password = "Ram@123F";

// Server configuration - Your computer's IP
const char* serverURL = "http://10.27.132.121:3000";

// Pin definitions
#define MQ3_PIN A0              // MQ-3 alcohol sensor
#define BUILTIN_LED 2           // Built-in LED on ESP32
#define BOOT_BUTTON 0           // Built-in BOOT button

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
  Serial.println("================================\n");
  
  // Startup blink pattern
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
    Serial.printf("   Warm-up countdown: %d seconds\r", i);
    digitalWrite(BUILTIN_LED, i % 2); // Blink during warm-up
    delay(1000);
  }
  
  digitalWrite(BUILTIN_LED, HIGH);
  Serial.println("\n✅ System ready!");
  Serial.println("📋 Instructions:");
  Serial.println("   - Automatic readings every 3 seconds");
  Serial.println("   - Press BOOT button for manual test");
  Serial.println("   - Breathe on sensor to test alcohol detection");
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
    delay(50); // Debounce
    if (digitalRead(BOOT_BUTTON) == LOW) {
      Serial.println("🔴 MANUAL TEST - Button pressed by Vraj");
      performAlcoholTest();
      delay(1000);
    }
  }
  
  // Status update every 20 seconds
  printPeriodicStatus();
  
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
    Serial.printf("🌐 Gateway: %s\n", WiFi.gatewayIP().toString().c_str());
    Serial.printf("🖥️  Server: %s\n", serverURL);
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection failed!");
    Serial.println("🔧 Please check:");
    Serial.println("   - WiFi name: Vraj's M35");
    Serial.println("   - Password: Eam@123F");
    Serial.println("   - 2.4GHz network (not 5GHz)");
    Serial.println("   - ESP32 is close to router");
  }
  Serial.println();
}

void performAlcoholTest() {
  Serial.println("🧪 Testing alcohol level...");
  
  // Read sensor
  alcoholLevel = readAlcoholLevel();
  
  // Display result
  Serial.printf("🍺 Alcohol Level: %.3f%% BAC\n", alcoholLevel);
  
  // Determine status
  String status = "SAFE";
  String result = "PASS";
  String message = "";
  
  if (alcoholLevel >= ALCOHOL_THRESHOLD) {
    status = "DRUNK";
    result = "FAIL";
    message = "🚨 DANGER: Alcohol detected above 0.08%!";
    Serial.println(message);
    Serial.println("🔒 Vehicle engine would be LOCKED");
    blinkAlert(10, 100); // Fast danger blinks
  } else if (alcoholLevel >= ALCOHOL_THRESHOLD * 0.7) {
    status = "WARNING";
    result = "PASS";
    message = "⚠️  WARNING: Approaching alcohol limit";
    Serial.println(message);
    Serial.println("🟡 Driver should be cautious");
    blinkAlert(3, 300); // Slow warning blinks
  } else {
    message = "✅ SAFE: No alcohol detected";
    Serial.println(message);
    Serial.println("🟢 Safe to operate vehicle");
    digitalWrite(BUILTIN_LED, HIGH); // Solid for safe
  }
  
  // Send to Vraj's dashboard
  sendToVrajDashboard(status, result, message);
  
  Serial.println("─────────────────────────────────");
}

float readAlcoholLevel() {
  long totalReading = 0;
  
  Serial.print("📊 Sensor readings: ");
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
  
  // Convert to BAC - calibrated for MQ-3
  float bac = 0.0;
  if (voltage > 0.5) {  // Baseline in clean air
    bac = (voltage - 0.5) * 0.4; // Sensitivity factor
  }
  
  return max(0.0f, bac);
}

void sendToVrajDashboard(String status, String result, String message) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi connection - cannot send to dashboard");
    return;
  }
  
  Serial.println("📤 Sending data to Vraj's dashboard...");
  
  HTTPClient http;
  http.begin(String(serverURL) + "/api/sensors/data");
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);
  
  // Create JSON payload for Vraj's system
  String payload = "{";
  payload += "\"vehicleId\":\"" + VEHICLE_ID + "\",";
  payload += "\"driverId\":\"" + DRIVER_ID + "\",";
  payload += "\"alcoholLevel\":" + String(alcoholLevel, 3) + ",";
  payload += "\"heartRate\":0,";
  payload += "\"temperature\":0,";
  payload += "\"timestamp\":" + String(millis()) + ",";
  payload += "\"status\":\"" + status + "\",";
  payload += "\"result\":\"" + result + "\"";
  payload += "}";
  
  Serial.println("📋 Payload: " + payload);
  
  int responseCode = http.POST(payload);
  
  if (responseCode > 0) {
    String response = http.getString();
    Serial.printf("✅ Dashboard Response (%d):\n", responseCode);
    Serial.println("   " + response);
    
    if (responseCode == 200) {
      Serial.println("🎉 Data successfully sent to Vraj's dashboard!");
      blinkSuccess(); // Success indication
    }
  } else {
    Serial.printf("❌ HTTP Error: %d\n", responseCode);
    Serial.println("🔧 Troubleshooting:");
    Serial.println("   - Check if server is running (npm start)");
    Serial.println("   - Verify IP address: 10.27.132.121");
    Serial.println("   - Check Windows firewall settings");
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
  // Quick double blink for success
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUILTIN_LED, LOW);
    delay(100);
    digitalWrite(BUILTIN_LED, HIGH);
    delay(100);
  }
}

void printPeriodicStatus() {
  static unsigned long lastStatus = 0;
  
  if (millis() - lastStatus >= 20000) { // Every 20 seconds
    Serial.println("\n📊 VRAJ'S SYSTEM STATUS:");
    Serial.printf("🕐 Uptime: %lu seconds\n", millis() / 1000);
    Serial.printf("📶 WiFi: %s (%d dBm)\n", 
                  WiFi.status() == WL_CONNECTED ? "Connected to Vraj's M35" : "Disconnected",
                  WiFi.RSSI());
    Serial.printf("🍺 Current BAC: %.3f%%\n", alcoholLevel);
    Serial.printf("💾 Free Memory: %d bytes\n", ESP.getFreeHeap());
    Serial.printf("🌐 Dashboard: http://10.27.132.121:3000\n");
    Serial.println();
    
    lastStatus = millis();
  }
}