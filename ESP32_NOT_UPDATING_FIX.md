# ESP32 Not Sending Data - Complete Fix

## Problem
Dashboard shows old data (714 seconds old). ESP32 is not sending new data to server.

## Root Cause
ESP32 cannot connect to server (HTTP Error: -1)

## Solution Steps

### Step 1: Verify ESP32 Code Has Correct IP

Open `arduino/vraj_smart_alcohol_monitor.ino` and check line 17:

```cpp
const char* serverURL = "http://10.149.32.121:3000";
```

✅ This is correct! (I already updated it)

### Step 2: Re-Upload Code to ESP32

**IMPORTANT: You MUST re-upload the code!**

1. Open Arduino IDE
2. Open `arduino/vraj_smart_alcohol_monitor.ino`
3. Select Board: "ESP32 Dev Module"
4. Select Port: Your ESP32 COM port
5. Click **Upload** button
6. Wait for "Done uploading"

### Step 3: Check Serial Monitor

After upload, open Serial Monitor (115200 baud):

**You should see:**
```
✅ Connected to Vraj's WiFi!
📡 ESP32 IP: 10.149.32.xxx
🧠 Smart Alcohol Detection...
📤 Sending to Smart Detection System...
✅ Smart Response (200): {"success":true...}
```

**If you see:**
```
❌ HTTP Errors: -1
```

Then continue to Step 4.

### Step 4: Check WiFi Connection

Make sure:
- ESP32 WiFi name: "Vraj's M35" ✅
- Computer WiFi: Same network
- ESP32 and computer on SAME WiFi

### Step 5: Check Windows Firewall

Windows Firewall might be blocking port 3000:

**Option A: Temporarily Disable (for testing)**
1. Open Windows Security
2. Firewall & network protection
3. Turn off temporarily
4. Test ESP32

**Option B: Add Exception**
1. Windows Firewall → Advanced Settings
2. Inbound Rules → New Rule
3. Port → TCP → 3000
4. Allow the connection
5. Apply to all profiles

### Step 6: Test Server from Browser

On your computer, open browser:
```
http://10.149.32.121:3000/api/smart-sensors/smart-status
```

You should see JSON response. If not, server is not running.

### Step 7: Verify Data is Coming

Run this command:
```bash
node check-latest-data.js
```

Look for:
```
Age: X seconds old
```

If X < 10 seconds → ESP32 is working! ✅
If X > 10 seconds → ESP32 not sending data ❌

## Quick Test Without ESP32

To test if dashboard works, run:
```bash
node simulate-esp32-data.js
```

This sends fake data to test dashboard display.

## Common Issues

### Issue 1: "HTTP Error: -1"
**Cause:** ESP32 can't reach server
**Fix:** Check firewall, verify IP, ensure same WiFi

### Issue 2: Dashboard doesn't update
**Cause:** Browser cache
**Fix:** Press Ctrl+Shift+R to hard refresh

### Issue 3: Old data showing
**Cause:** ESP32 not sending new data
**Fix:** Check Serial Monitor for errors

## Success Checklist

- [ ] Arduino code has IP: 10.149.32.121
- [ ] Code re-uploaded to ESP32
- [ ] Serial Monitor shows "Smart Response (200)"
- [ ] Server is running (node server.js)
- [ ] Firewall allows port 3000
- [ ] Dashboard refreshed (Ctrl+Shift+R)
- [ ] check-latest-data.js shows age < 10s

## Still Not Working?

Send me screenshot of:
1. ESP32 Serial Monitor
2. Arduino code (line 17)
3. Output of: node check-latest-data.js
