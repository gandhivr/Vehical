const http = require('http');

function testAnalyticsEndpoint() {
    console.log('Testing Python analytics endpoint...');
    
    const postData = JSON.stringify({
        driverId: null,
        timeRange: null
    });
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/python-analytics/analyze-alcohol',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };
    
    const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            try {
                const result = JSON.parse(data);
                console.log('✅ Analytics endpoint working!');
                console.log('Result:', result);
            } catch (e) {
                console.log('Response:', data);
            }
        });
    });
    
    req.on('error', (error) => {
        console.error('❌ Request failed:', error.message);
    });
    
    req.write(postData);
    req.end();
}

testAnalyticsEndpoint();