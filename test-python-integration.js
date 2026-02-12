const { spawn } = require('child_process');

// Simple test to verify Python integration
function testPythonIntegration() {
    console.log('Testing Python integration...');
    
    const testData = [
        { level: 0.02, timestamp: new Date() },
        { level: 0.05, timestamp: new Date() },
        { level: 0.01, timestamp: new Date() }
    ];
    
    const python = spawn('py', ['python-integration/simple_analyzer.py']);
    
    let output = '';
    let error = '';
    
    python.stdin.write(JSON.stringify(testData));
    python.stdin.end();
    
    python.stdout.on('data', (data) => {
        output += data.toString();
    });
    
    python.stderr.on('data', (data) => {
        error += data.toString();
    });
    
    python.on('close', (code) => {
        if (code === 0) {
            try {
                const result = JSON.parse(output);
                console.log('✅ Python integration working!');
                console.log('Analysis result:', result);
            } catch (e) {
                console.log('❌ Invalid JSON response:', output);
            }
        } else {
            console.log('❌ Python script failed:', error);
        }
    });
}

testPythonIntegration();