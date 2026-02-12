// Enhanced Analytics for IoT Driver Management System

class EnhancedAnalytics {
    constructor() {
        this.charts = {};
        this.init();
    }

    init() {
        this.createDriverStatusChart();
        this.createTestTrendsChart();
        this.createVehicleUtilizationChart();
        this.createAlertSeverityChart();
    }

    async createDriverStatusChart() {
        try {
            const response = await fetch('/api/drivers');
            const drivers = await response.json();
            
            const statusCounts = drivers.reduce((acc, driver) => {
                acc[driver.status] = (acc[driver.status] || 0) + 1;
                return acc;
            }, {});

            const ctx = document.getElementById('driverStatusChart');
            if (!ctx) return;

            this.charts.driverStatus = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statusCounts),
                    datasets: [{
                        data: Object.values(statusCounts),
                        backgroundColor: [
                            '#28a745', // SAFE - Green
                            '#ffc107', // WARNING - Yellow
                            '#dc3545', // DRUNK - Red
                            '#6c757d'  // FIRED - Gray
                        ],
                        borderWidth: 3,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 20,
                                usePointStyle: true
                            }
                        },
                        title: {
                            display: true,
                            text: 'Driver Status Distribution',
                            font: { size: 16, weight: 'bold' }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating driver status chart:', error);
        }
    }

    async createTestTrendsChart() {
        try {
            // Generate sample test trend data
            const testData = this.generateTestTrendData();
            
            const ctx = document.getElementById('testTrendsChart');
            if (!ctx) return;

            this.charts.testTrends = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: testData.labels,
                    datasets: [{
                        label: 'Pass Rate %',
                        data: testData.passRates,
                        borderColor: '#28a745',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }, {
                        label: 'Total Tests',
                        data: testData.totalTests,
                        borderColor: '#007bff',
                        backgroundColor: 'rgba(0, 123, 255, 0.1)',
                        borderWidth: 3,
                        fill: false,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Test Trends (Last 7 Days)',
                            font: { size: 16, weight: 'bold' }
                        },
                        legend: {
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            title: {
                                display: true,
                                text: 'Pass Rate (%)'
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            title: {
                                display: true,
                                text: 'Total Tests'
                            },
                            grid: {
                                drawOnChartArea: false,
                            },
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating test trends chart:', error);
        }
    }

    async createVehicleUtilizationChart() {
        try {
            const response = await fetch('/api/vehicles');
            const vehicles = await response.json();
            
            const utilizationData = vehicles.map(vehicle => ({
                label: vehicle.vehicleId,
                utilization: Math.floor(Math.random() * 100) // Demo data
            }));

            const ctx = document.getElementById('vehicleUtilizationChart');
            if (!ctx) return;

            this.charts.vehicleUtilization = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: utilizationData.map(v => v.label),
                    datasets: [{
                        label: 'Utilization %',
                        data: utilizationData.map(v => v.utilization),
                        backgroundColor: utilizationData.map(v => 
                            v.utilization > 80 ? '#dc3545' : 
                            v.utilization > 60 ? '#ffc107' : '#28a745'
                        ),
                        borderColor: '#fff',
                        borderWidth: 2,
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Vehicle Utilization',
                            font: { size: 16, weight: 'bold' }
                        },
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Utilization (%)'
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating vehicle utilization chart:', error);
        }
    }

    async createAlertSeverityChart() {
        try {
            const response = await fetch('/api/dashboard/alerts');
            const alerts = await response.json();
            
            const severityCounts = alerts.reduce((acc, alert) => {
                acc[alert.severity] = (acc[alert.severity] || 0) + 1;
                return acc;
            }, {});

            const ctx = document.getElementById('alertSeverityChart');
            if (!ctx) return;

            this.charts.alertSeverity = new Chart(ctx, {
                type: 'polarArea',
                data: {
                    labels: Object.keys(severityCounts),
                    datasets: [{
                        data: Object.values(severityCounts),
                        backgroundColor: [
                            'rgba(220, 53, 69, 0.8)',   // CRITICAL - Red
                            'rgba(255, 193, 7, 0.8)',   // HIGH - Orange
                            'rgba(255, 193, 7, 0.6)',   // MEDIUM - Yellow
                            'rgba(23, 162, 184, 0.8)'   // LOW - Blue
                        ],
                        borderColor: '#fff',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Alert Severity Distribution',
                            font: { size: 16, weight: 'bold' }
                        },
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating alert severity chart:', error);
        }
    }

    generateTestTrendData() {
        const labels = [];
        const passRates = [];
        const totalTests = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            
            // Generate realistic demo data
            const tests = Math.floor(Math.random() * 20) + 10;
            const passRate = Math.floor(Math.random() * 30) + 70; // 70-100%
            
            totalTests.push(tests);
            passRates.push(passRate);
        }
        
        return { labels, passRates, totalTests };
    }

    refreshCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.init();
    }
}

// Initialize enhanced analytics when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (typeof Chart !== 'undefined') {
        window.enhancedAnalytics = new EnhancedAnalytics();
    }
});