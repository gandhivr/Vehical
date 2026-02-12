const http = require('http');

async function testEndpoint(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const postData = data ? JSON.stringify(data) : null;
        
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...(postData && { 'Content-Length': Buffer.byteLength(postData) })
            }
        };
        
        const req = http.request(options, (res) => {
            let responseData = '';
            
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            res.on('end', () => {
                try {
                    const result = JSON.parse(responseData);
                    resolve({ success: true, data: result, status: res.statusCode });
                } catch (e) {
                    resolve({ success: false, error: 'Invalid JSON', raw: responseData, status: res.statusCode });
                }
            });
        });
        
        req.on('error', (error) => {
            reject(error);
        });
        
        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

async function runAllTests() {
    console.log('🧪 Testing all Python Analytics endpoints...\n');
    
    const tests = [
        {
            name: 'Alcohol Analysis',
            path: '/api/python-analytics/analyze-alcohol',
            method: 'POST',
            data: { driverId: null, timeRange: null }
        },
        {
            name: 'Behavior Analysis',
            path: '/api/python-analytics/analyze-behavior',
            method: 'POST',
            data: { driverId: null, timeRange: null }
        },
        {
            name: 'Dashboard Analytics',
            path: '/api/python-analytics/dashboard-analytics',
            method: 'GET'
        }
    ];
    
    for (const test of tests) {
        try {
            console.log(`Testing ${test.name}...`);
            const result = await testEndpoint(test.path, test.method, test.data);
            
            if (result.success && result.data.success) {
                console.log(`✅ ${test.name}: PASSED`);
                console.log(`   Records analyzed: ${result.data.recordsAnalyzed || 'N/A'}`);
                console.log(`   Message: ${result.data.message || 'No message'}`);
            } else {
                console.log(`❌ ${test.name}: FAILED`);
                console.log(`   Error: ${result.error || result.data?.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.log(`❌ ${test.name}: ERROR - ${error.message}`);
        }
        console.log('');
    }
    
    console.log('🎉 All tests completed!');
    console.log('\n📝 Next steps:');
    console.log('1. Visit http://localhost:3000/python-test.html to test in browser');
    console.log('2. Visit http://localhost:3000/ for the main dashboard');
    console.log('3. Click "Run Python Analytics" button in the dashboard');
}

runAllTests();