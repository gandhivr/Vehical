class PythonAnalytics {
    static async analyzeAlcoholData(driverId = null, timeRange = null) {
        try {
            const response = await fetch('/api/python-analytics/analyze-alcohol', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ driverId, timeRange })
            });
            
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error analyzing alcohol data:', error);
            throw error;
        }
    }
    
    static async analyzeBehaviorData(driverId = null, timeRange = null) {
        try {
            const response = await fetch('/api/python-analytics/analyze-behavior', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ driverId, timeRange })
            });
            
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error analyzing behavior data:', error);
            throw error;
        }
    }
    
    static async getDashboardAnalytics(driverId = null) {
        try {
            const url = driverId 
                ? `/api/python-analytics/dashboard-analytics/${driverId}`
                : '/api/python-analytics/dashboard-analytics';
                
            const response = await fetch(url);
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error getting dashboard analytics:', error);
            throw error;
        }
    }
    
    static displayAnalyticsResults(containerId, data) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        let html = '<div class="analytics-results">';
        
        if (data.alcohol) {
            html += `
                <div class="analytics-section">
                    <h3>Alcohol Analysis</h3>
                    <div class="analytics-grid">
                        <div class="metric">
                            <span class="label">Average Level:</span>
                            <span class="value">${data.alcohol.average?.toFixed(3) || 'N/A'}</span>
                        </div>
                        <div class="metric">
                            <span class="label">Risk Assessment:</span>
                            <span class="value ${data.alcohol.risk_assessment?.toLowerCase()}">${data.alcohol.risk_assessment || 'N/A'}</span>
                        </div>
                        <div class="metric">
                            <span class="label">Max Level:</span>
                            <span class="value">${data.alcohol.max?.toFixed(3) || 'N/A'}</span>
                        </div>
                        <div class="metric">
                            <span class="label">Std Deviation:</span>
                            <span class="value">${data.alcohol.std_deviation?.toFixed(3) || 'N/A'}</span>
                        </div>
                    </div>
                </div>
            `;
        }
        
        if (data.behavior) {
            html += `
                <div class="analytics-section">
                    <h3>Behavior Analysis</h3>
                    <div class="analytics-grid">
                        <div class="metric">
                            <span class="label">Anomalies Detected:</span>
                            <span class="value">${data.behavior.anomalies_detected || 0}</span>
                        </div>
                        <div class="metric">
                            <span class="label">Anomaly Percentage:</span>
                            <span class="value">${data.behavior.anomaly_percentage?.toFixed(1) || 0}%</span>
                        </div>
                        <div class="metric">
                            <span class="label">Risk Score:</span>
                            <span class="value">${data.behavior.average_risk_score?.toFixed(3) || 'N/A'}</span>
                        </div>
                    </div>
                    ${data.behavior.recommendations ? `
                        <div class="recommendations">
                            <h4>Recommendations:</h4>
                            <ul>
                                ${data.behavior.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}
                </div>
            `;
        }
        
        html += '</div>';
        container.innerHTML = html;
    }
}

// Add analytics button to dashboard
document.addEventListener('DOMContentLoaded', function() {
    const dashboardContainer = document.querySelector('.dashboard-container');
    if (dashboardContainer) {
        const analyticsButton = document.createElement('button');
        analyticsButton.textContent = 'Run Python Analytics';
        analyticsButton.className = 'btn btn-analytics';
        analyticsButton.onclick = runPythonAnalytics;
        
        dashboardContainer.appendChild(analyticsButton);
        
        // Create analytics results container
        const resultsContainer = document.createElement('div');
        resultsContainer.id = 'python-analytics-results';
        resultsContainer.className = 'analytics-container';
        dashboardContainer.appendChild(resultsContainer);
    }
});

async function runPythonAnalytics() {
    try {
        const loadingDiv = document.getElementById('python-analytics-results');
        loadingDiv.innerHTML = '<div class="loading">Running Python analytics...</div>';
        
        const analytics = await PythonAnalytics.getDashboardAnalytics();
        
        if (analytics.success) {
            PythonAnalytics.displayAnalyticsResults('python-analytics-results', analytics.data);
        } else {
            loadingDiv.innerHTML = '<div class="error">Failed to run analytics</div>';
        }
    } catch (error) {
        console.error('Analytics error:', error);
        document.getElementById('python-analytics-results').innerHTML = 
            '<div class="error">Error running analytics</div>';
    }
}