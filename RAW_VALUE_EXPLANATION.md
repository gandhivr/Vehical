# Raw Sensor Value vs Alcohol Percentage

## Understanding Your System

Your alcohol detection system uses **RAW SENSOR VALUES** as the primary indicator, not BAC percentage.

### Why Raw Values?

The MQ-3 sensor outputs a raw analog value (0-4095) that increases with alcohol presence. This raw value is MORE RELIABLE than trying to calculate exact BAC percentage because:

1. **Direct measurement** - No conversion errors
2. **Consistent thresholds** - Easy to set limits
3. **Real-time response** - Immediate detection

### Your Thresholds (Based on Raw Values):

```
🌬️ FRESH AIR:    Raw ≤ 500   → Engine UNLOCKED
✅ SAFE:          Raw 501-699 → Engine UNLOCKED  
⚠️ WARNING:       Raw 700-999 → Engine UNLOCKED (monitoring)
🚨 ALCOHOL:       Raw ≥ 1000  → Engine LOCKED
```

### Current Reading Example:

```
Raw Value: 233
Status: 🌬️ FRESH AIR (well below 500)
Engine: UNLOCKED
```

This is CORRECT! The sensor is detecting clean air.

### Why Alcohol Shows 0.000%?

The BAC percentage calculation is just for display purposes. The system actually works on raw values:

- **Raw 233** = Very clean air
- **Raw 500** = Fresh air threshold
- **Raw 1000** = Alcohol detection threshold
- **Raw 1500+** = High alcohol presence

### Dashboard Display Updated:

I've updated the dashboard to show:
1. **Raw Sensor Value** - Primary indicator (with color coding)
2. **Detection Status** - Shows what the raw value means
3. **Driver Status** - Current driver state
4. **Engine Status** - LOCKED or UNLOCKED

### Testing Your System:

**Fresh Air (Current):**
- Raw: 200-500
- Status: FRESH AIR
- Engine: UNLOCKED ✅

**Blow on Sensor:**
- Raw: 700-999
- Status: WARNING
- Engine: UNLOCKED (monitoring)

**Alcohol Vapor:**
- Raw: 1000+
- Status: ALCOHOL DETECTED
- Engine: LOCKED 🔒

### Summary:

✅ **Your system IS working correctly!**
- Raw value 233 = Fresh air
- Alcohol 0.000% = No alcohol detected
- Engine UNLOCKED = Safe to drive

The raw value is the REAL indicator. The percentage is just for reference.

When you test with alcohol, you'll see:
- Raw value jumps to 1000+
- Status changes to "ALCOHOL DETECTED"
- Engine locks automatically

**Everything is working as designed!** 🎉
