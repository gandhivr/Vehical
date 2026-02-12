/*
 * MQ-3 Sensor Test - Check if sensor is working
 * This will show raw sensor readings
 */

#define MQ3_PIN A0

void setup() {
  Serial.begin(115200);
  Serial.println("================================");
  Serial.println("🧪 MQ-3 SENSOR TEST");
  Serial.println("================================");
  Serial.println("Checking if sensor is connected...");
  Serial.println();
  
  // Warm up sensor
  Serial.println("🔥 Warming up sensor for 30 seconds...");
  for(int i = 30; i > 0; i--) {
    Serial.printf("Warm-up: %d seconds remaining\r", i);
    delay(1000);
  }
  Serial.println("\n✅ Warm-up complete!");
  Serial.println();
}

void loop() {
  // Read raw sensor value
  int rawReading = analogRead(MQ3_PIN);
  float voltage = (rawReading / 4095.0) * 3.3;
  
  Serial.println("📊 SENSOR READINGS:");
  Serial.printf("   Raw Value: %d\n", rawReading);
  Serial.printf("   Voltage: %.3fV\n", voltage);
  
  // Check if sensor is responding
  if (rawReading < 100) {
    Serial.println("❌ PROBLEM: Very low reading - check wiring!");
    Serial.println("   - Is VCC connected to 3.3V?");
    Serial.println("   - Is GND connected?");
    Serial.println("   - Is A0 connected to GPIO36?");
  } else if (rawReading > 4000) {
    Serial.println("❌ PROBLEM: Very high reading - check connections!");
  } else {
    Serial.println("✅ Sensor is responding normally");
    Serial.println("💡 Try breathing on sensor or use hand sanitizer nearby");
  }
  
  Serial.println("─────────────────────────────");
  delay(2000); // Read every 2 seconds
}