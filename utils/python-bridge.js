const { spawn } = require('child_process');
const path = require('path');

class PythonBridge {
    static async runPythonScript(scriptName, data) {
        return new Promise((resolve, reject) => {
            const scriptPath = path.join(__dirname, '..', 'python-integration', scriptName);
            const python = spawn('py', [scriptPath]);
            
            let output = '';
            let error = '';
            
            // Send data to Python script
            python.stdin.write(JSON.stringify(data));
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
                        resolve(JSON.parse(output));
                    } catch (e) {
                        reject(new Error('Invalid JSON response from Python script'));
                    }
                } else {
                    reject(new Error(`Python script failed: ${error}`));
                }
            });
        });
    }
    
    static async analyzeAlcoholData(alcoholTests) {
        return await this.runPythonScript('simple_analyzer.py', alcoholTests);
    }
    
    static async processDriverBehavior(behaviorData) {
        return await this.runPythonScript('simple_analyzer.py', behaviorData);
    }
}

module.exports = PythonBridge;