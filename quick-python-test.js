const PythonBridge = require('./utils/python-bridge');

async function quickTest() {
    console.log('🧪 Testing Python Bridge...');
    
    // Test alcohol analysis
    const alcoholData = [
        { level: 0.02, timestamp: new Date() },
        { level: 0.05, timestamp: new Date() },
        { level: 0.09, timestamp: new Date() },
        { level: 0.01, timestamp: new Date() }
    ];
    
    try {
        console.log('Testing alcohol analysis...');
        const alcoholResult = await PythonBridge.analyzeAlcoholData(alcoholData);
        console.log('✅ Alcohol Analysis:', alcoholResult);
    } catch (error) {
        console.log('❌ Alcohol Analysis Error:', error.message);
    }
    
    // Test behavior analysis
    const behaviorData = [
        { speed: 85, acceleration: 2.5, steering_angle: 15, brake_pressure: 20 },
        { speed: 95, acceleration: -3.0, steering_angle: -10, brake_pressure: 80 },
        { speed: 60, acceleration: 1.0, steering_angle: 5, brake_pressure: 10 },
        { speed: 120, acceleration: 3.5, steering_angle: 25, brake_pressure: 5 }
    ];
    
    try {
        console.log('Testing behavior analysis...');
        const behaviorResult = await PythonBridge.processDriverBehavior(behaviorData);
        console.log('✅ Behavior Analysis:', behaviorResult);
    } catch (error) {
        console.log('❌ Behavior Analysis Error:', error.message);
    }
}

quickTest();