const fetch = require('node-fetch');

async function testAnalyticsEndpoint() {
    try {
        console.log('Testing Python analytics endpoint...');
        
        // Test alcohol analysis
        const alcoholResponse = await fetch('http://localhost:3000/api/python-analytics/analyze-alcohol', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                driverId: null,
                timeRange: null
            })
        });
        
        const alcoholResult = await alcoholResponse.json();
        console.log('Alcohol Analysis Result:', alcoholResult);
        
        // Test behavior analysis
        const behaviorResponse = await fetch('http://localhost:3000/api/python-analytics/analyze-behavior', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                driverId: null,
                timeRange: null
            })
        });
        
        const behaviorResult = await behaviorResponse.json();
        console.log('Behavior Analysis Result:', behaviorResult);
        
    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

testAnalyticsEndpoint();