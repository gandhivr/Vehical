// Quick fix to display ESP32 data on the modern dashboard
const http = require('http');

// Create a simple test to show live data
function createLiveDataDisplay() {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ESP32 Live Data - Vraj's System</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            margin: 0;
            padding: 20px;
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
        }
        .card { 
            background: rgba(255,255,255,0.1); 
            border-radius: 15px; 
            padding: 20px; 
            margin: 20px 0;
            backdrop-filter: blur(10px);
        }
        .stats { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; 
            margin: 20px 0;
        }
        .stat-card { 
            background: rgba(255,255,255,0.15); 
            padding: 20px; 
            border-radius: 10px; 
            text-align: center;
        }
        .stat-number { 
            font-size: 2.5em; 
            font-weight: bold; 
            margin: 10px 0;
        }
        .live-data { 
            background: rgba(0,255,0,0.1); 
            border: 2px solid #00ff00; 
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { border-color: #00ff00; }
            50% { border-color: #00aa00; }
            100% { border-color: #00ff00; }
        }
        .status-safe { color: #00ff00; }
        .status-warning { color: #ffaa00; }
        .status-danger { color: #ff0000; }
        .refresh-btn {
            background: #00ff00;
            color: black;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🍺 Vraj's ESP32 Alcohol Monitor - Live Data</h1>
        <p>Real-time data from your ESP32 sensor</p>
        
        <button class="refresh-btn" onclick="loadData()">🔄 Refresh Data</button>
        
        <div class="stats">
            <div class="stat-card">
                <div>📊 Raw Sensor Value</div>
                <div class="stat-number" id="rawValue">Loading...</div>
            </div>
            <div class="stat-card">
                <div>🍺 Alcohol Level</div>
                <div class="stat-number" id="alcoholLevel">Loading...</div>
            </div>
            <div class="stat-card">
                <div>👤 Driver Status</div>
                <div class="stat-number" id="driverStatus">Loading...</div>
            </div>
            <div class="stat-card">
                <div>🚗 Engine Status</div>
                <div class="stat-number" id="engineStatus">Loading...</div>
            </div>
        </div>
        
        <div class="card live-data">
            <h3>📡 Live ESP32 Data Stream</h3>
            <div id="liveDataLog">
                <p>Waiting for ESP32 data...</p>
            </div>
        </div>
        
        <div class="card">
            <h3>📈 Recent Test Results</h3>
            <div id="recentTests">Loading...</div>
        </div>
    </div>

    <script>
        let lastUpdate = 0;
        
        async function loadData() {
            try {
                // Get latest driver data
                const driversResponse = await fetch('/api/drivers');
                const drivers = await driversResponse.json();
                
                // Get recent tests
                const testsResponse = await fetch('/api/dashboard/tests/recent?hours=1');
                const tests = await testsResponse.json();
                
                // Find DR001 (your ESP32 driver)
                const esp32Driver = drivers.find(d => d.driverId === 'DR001');
                
                if (esp32Driver) {
                    document.getElementById('driverStatus').textContent = esp32Driver.status;
                    document.getElementById('driverStatus').className = 'stat-number status-' + esp32Driver.status.toLowerCase();
                }
                
                // Show recent tests
                if (tests.length > 0) {
                    const latestTest = tests[0];
                    document.getElementById('alcoholLevel').textContent = (latestTest.alcoholLevel * 100).toFixed(3) + '%';
                    document.getElementById('rawValue').textContent = latestTest.rawSensorValue || 'N/A';
                    document.getElementById('engineStatus').textContent = latestTest.result === 'FAIL' ? 'LOCKED' : 'UNLOCKED';
                    document.getElementById('engineStatus').className = 'stat-number status-' + (latestTest.result === 'FAIL' ? 'danger' : 'safe');
                    
                    // Update live log
                    const logDiv = document.getElementById('liveDataLog');
                    const timestamp = new Date(latestTest.timestamp).toLocaleTimeString();
                    logDiv.innerHTML = \`
                        <p><strong>Latest Reading (\${timestamp}):</strong></p>
                        <p>🍺 Alcohol: \${(latestTest.alcoholLevel * 100).toFixed(3)}% BAC</p>
                        <p>📊 Raw Value: \${latestTest.rawSensorValue || 'N/A'}</p>
                        <p>✅ Result: \${latestTest.result}</p>
                        <p>🚗 Engine: \${latestTest.result === 'FAIL' ? '🔒 LOCKED' : '🔓 UNLOCKED'}</p>
                    \`;
                }
                
                // Show recent tests table
                let testsHTML = '<table style="width:100%; color:white;"><tr><th>Time</th><th>Alcohol</th><th>Result</th><th>Engine</th></tr>';
                tests.slice(0, 10).forEach(test => {
                    const time = new Date(test.timestamp).toLocaleTimeString();
                    const alcohol = (test.alcoholLevel * 100).toFixed(3) + '%';
                    const resultColor = test.result === 'FAIL' ? '#ff0000' : '#00ff00';
                    testsHTML += \`<tr>
                        <td>\${time}</td>
                        <td>\${alcohol}</td>
                        <td style="color:\${resultColor}">\${test.result}</td>
                        <td>\${test.result === 'FAIL' ? '🔒 LOCKED' : '🔓 UNLOCKED'}</td>
                    </tr>\`;
                });
                testsHTML += '</table>';
                document.getElementById('recentTests').innerHTML = testsHTML;
                
                lastUpdate = Date.now();
                
            } catch (error) {
                console.error('Error loading data:', error);
                document.getElementById('liveDataLog').innerHTML = '<p style="color:#ff0000">Error loading data: ' + error.message + '</p>';
            }
        }
        
        // Load data immediately and then every 3 seconds
        loadData();
        setInterval(loadData, 3000);
        
        // Update time display
        setInterval(() => {
            const timeSinceUpdate = Math.floor((Date.now() - lastUpdate) / 1000);
            document.title = \`ESP32 Live Data (Updated \${timeSinceUpdate}s ago)\`;
        }, 1000);
    </script>
</body>
</html>`;
  
  return html;
}

// Write the HTML file
const fs = require('fs');
fs.writeFileSync('public/esp32-live.html', createLiveDataDisplay());

console.log('✅ Created ESP32 live data page!');
console.log('🌐 Access it at: http://localhost:3000/esp32-live.html');
console.log('📊 This page will show your real-time ESP32 data every 3 seconds');