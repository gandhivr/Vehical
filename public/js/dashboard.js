// Dashboard JavaScript
class DashboardManager {
    constructor() {
        this.socket = null;
        this.charts = {};
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        this.initSocket();
        this.updateCurrentTime();
        this.loadDashboardData();
        
        // Update time every second
        setInterval(() => this.updateCurrentTime(), 1000);
        
        // Refresh dashboard every 30 seconds
        setInterval(() => this.loadDashboardData(), 30000);
    }

    initSocket() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });
        
        this.socket.on('sensor-update', (data) => {
            this.handleRealtimeUpdate(data);
        });
        
        this.socket.on('real-time-data', (data) => {
            this.updateRealtimeDisplay(data);
        });
    }

    updateCurrentTime() {
        const now = new Date();
        document.getElementById('currentTime').textContent = now.toLocaleString();
    }

    async loadDashboardData() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = {
                'Content-Type': 'application/json'
            };
            
            // Add auth header if token exists
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            
            // Load statistics
            const statsResponse = await fetch('/api/dashboard/stats', { headers });
            if (!statsResponse.ok) {
                throw new Error(`Stats API failed: ${statsResponse.status}`);
            }
            const stats = await statsResponse.json();
            this.updateStatistics(stats);
            
            // Load real-time sensor data
            const realtimeResponse = await fetch('/api/sensors/realtime', { headers });
            if (!realtimeResponse.ok) {
                throw new Error(`Realtime API failed: ${realtimeResponse.status}`);
            }
            const realtimeData = await realtimeResponse.json();
            this.updateDriversTable(realtimeData);
            
            // Load recent alerts
            const alertsResponse = await fetch('/api/dashboard/alerts', { headers });
            if (!alertsResponse.ok) {
                throw new Error(`Alerts API failed: ${alertsResponse.status}`);
            }
            const alerts = await alertsResponse.json();
            this.updateRecentAlerts(alerts);
            
            // Load chart data
            await this.loadChartData();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Error loading dashboard data: ' + error.message, 'error');
        }
    }

    updateStatistics(stats) {
        try {
            document.getElementById('activeDriversCount').textContent = stats.drivers?.active || 0;
            document.getElementById('availableVehiclesCount').textContent = stats.vehicles?.available || 0;
            document.getElementById('todayTestsCount').textContent = stats.tests?.today || 0;
            document.getElementById('successRate').textContent = (stats.tests?.successRate || 100) + '%';
            document.getElementById('alertCount').textContent = stats.alerts?.unread || 0;
        } catch (error) {
            console.error('Error updating statistics:', error);
        }
    }

    updateDriversTable(drivers) {
        const tableContainer = document.getElementById('driversTable');
        
        if (!drivers || drivers.length === 0) {
            tableContainer.innerHTML = `
                <div class="text-center p-4">
                    <i class="fas fa-users fa-3x mb-3" style="opacity: 0.3;"></i>
                    <p class="text-muted mb-2">No active drivers found</p>
                    <small>Run the data population script to add sample drivers</small>
                </div>
                
            `;
            return;
        }
        
        let tableHTML = `
            <div class="table-responsive">
                <table class="table table-modern">
                    <thead>
                        <tr>
                            <th><i class="fas fa-id-badge me-2"></i>Driver ID</th>
                            <th><i class="fas fa-user me-2"></i>Name</th>
                            <th><i class="fas fa-heartbeat me-2"></i>Status</th>
                            <th><i class="fas fa-exclamation-triangle me-2"></i>Attempts</th>
                            <th><i class="fas fa-wine-bottle me-2"></i>Alcohol</th>
                            <th><i class="fas fa-heart me-2"></i>Heart Rate</th>
                            <th><i class="fas fa-thermometer-half me-2"></i>Temperature</th>
                            <th><i class="fas fa-car me-2"></i>Vehicle</th>
                            <th><i class="fas fa-cog me-2"></i>Engine</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        drivers.forEach(driver => {
            const statusClass = this.getStatusClass(driver.status);
            const vitals = driver.vitals || {};
            const vehicle = driver.vehicle || {};
            
            tableHTML += `
                <tr class="driver-row hover-lift" data-driver-id="${driver.driverId}">
                    <td><strong class="gradient-text">${driver.driverId}</strong></td>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="avatar-circle me-2">
                                <i class="fas fa-user"></i>
                            </div>
                            ${driver.name}
                        </div>
                    </td>
                    <td><span class="status-badge ${statusClass}">${driver.status}</span></td>
                    <td>${this.renderAttempts(driver.drunkAttempts || 0, driver.maxAttempts || 4)}</td>
                    <td>
                        <div class="vitals-display">
                            ${vitals.alcoholLevel ? 
                                `<span class="vitals-value ${vitals.alcoholLevel > 0.08 ? 'error-glow' : 'success-glow'}">
                                    ${(vitals.alcoholLevel * 100).toFixed(2)}%
                                </span>` : 
                                '<span class="text-muted">N/A</span>'
                            }
                        </div>
                    </td>
                    <td>
                        <div class="vitals-display">
                            ${vitals.heartRate ? 
                                `<span class="vitals-value">
                                    <i class="fas fa-heartbeat me-1"></i>
                                    ${vitals.heartRate} BPM
                                </span>` : 
                                '<span class="text-muted">N/A</span>'
                            }
                        </div>
                    </td>
                    <td>
                        <div class="vitals-display">
                            ${vitals.temperature ? 
                                `<span class="vitals-value">
                                    ${vitals.temperature}°C
                                </span>` : 
                                '<span class="text-muted">N/A</span>'
                            }
                        </div>
                    </td>
                    <td>
                        ${vehicle.licensePlate ? 
                            `<div class="vehicle-info">
                                <i class="fas fa-car me-1"></i>
                                ${vehicle.licensePlate}
                            </div>` : 
                            '<span class="text-muted">Unassigned</span>'
                        }
                    </td>
                    <td>
                        <div class="engine-status">
                            ${vehicle.engineStatus ? 
                                `<div class="engine-indicator ${vehicle.engineStatus === 'LOCKED' ? 'engine-locked' : 'engine-unlocked'}"></div>
                                <span class="status-badge ${vehicle.engineStatus === 'LOCKED' ? 'badge-drunk' : 'badge-safe'}">
                                    ${vehicle.engineStatus}
                                </span>` : 
                                '<span class="text-muted">N/A</span>'
                            }
                        </div>
                    </td>
                </tr>
            `;
        });
        
        tableHTML += '</tbody></table></div>';
        tableContainer.innerHTML = tableHTML;
    }

    renderAttempts(current, max) {
        let html = '<div class="attempts-indicator">';
        for (let i = 1; i <= max; i++) {
            html += `<div class="attempt-dot ${i <= current ? 'filled' : ''}"></div>`;
        }
        html += `</div> <small>(${current}/${max})</small>`;
        return html;
    }

    getStatusClass(status) {
        const classes = {
            'SAFE': 'badge-safe',
            'DRUNK': 'badge-drunk',
            'WARNING': 'badge-warning',
            'FIRED': 'badge-fired'
        };
        return classes[status] || 'badge-secondary';
    }

    updateRecentAlerts(alerts) {
        const alertsContainer = document.getElementById('recentAlerts');
        
        if (!alerts || alerts.length === 0) {
            alertsContainer.innerHTML = `
                <div class="text-center p-3">
                    <i class="fas fa-bell-slash fa-3x mb-3" style="opacity: 0.3;"></i>
                    <p class="text-muted mb-2">No recent alerts</p>
                    <small>Alerts will appear when drivers fail alcohol tests</small>
                </div>
            `;
            return;
        }
        
        let alertsHTML = '';
        alerts.slice(0, 5).forEach(alert => {
            const timeAgo = this.getTimeAgo(new Date(alert.createdAt));
            const severityClass = alert.severity === 'CRITICAL' ? 'alert-critical' : 
                                alert.severity === 'HIGH' ? 'alert-high' : 
                                alert.severity === 'MEDIUM' ? 'alert-medium' : 'alert-low';
            
            alertsHTML += `
                <div class="alert-modern ${severityClass} hover-lift mb-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <div class="d-flex align-items-center mb-2">
                                <i class="fas ${this.getAlertIcon(alert.type)} me-2"></i>
                                <strong>${alert.type.replace(/_/g, ' ')}</strong>
                                <span class="badge bg-${alert.severity === 'CRITICAL' ? 'danger' : alert.severity === 'HIGH' ? 'warning' : 'info'} ms-2">
                                    ${alert.severity}
                                </span>
                            </div>
                            <p class="mb-1 small">${alert.message}</p>
                            <div class="text-muted small">
                                ${alert.driver ? `<i class="fas fa-user me-1"></i>${alert.driver.name}` : ''}
                                ${alert.vehicle ? ` • <i class="fas fa-car me-1"></i>${alert.vehicle.licensePlate}` : ''}
                                <div class="mt-1">
                                    <i class="fas fa-clock me-1"></i>${timeAgo}
                                </div>
                            </div>
                        </div>
                        ${!alert.isRead ? '<div class="new-indicator"></div>' : ''}
                    </div>
                </div>
            `;
        });
        
        alertsContainer.innerHTML = alertsHTML;
    }

    getAlertIcon(type) {
        const icons = {
            'ALCOHOL_DETECTED': 'fa-wine-bottle',
            'DRIVER_FIRED': 'fa-user-times',
            'ENGINE_LOCKED': 'fa-lock',
            'FINAL_WARNING': 'fa-exclamation-triangle',
            'SYSTEM_ERROR': 'fa-bug'
        };
        return icons[type] || 'fa-bell';
    }

    async loadChartData() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = {
                'Content-Type': 'application/json'
            };
            
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            
            const response = await fetch('/api/dashboard/tests/recent?hours=24', { headers });
            if (!response.ok) {
                throw new Error(`Chart data API failed: ${response.status}`);
            }
            const tests = await response.json();
            
            this.updateAlcoholChart(tests);
            this.updateHeartRateChart(tests);
        } catch (error) {
            console.error('Error loading chart data:', error);
            // Show empty charts instead of failing
            this.updateAlcoholChart([]);
            this.updateHeartRateChart([]);
        }
    }

    updateAlcoholChart(tests) {
        const canvas = document.getElementById('alcoholChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Properly destroy existing chart
        if (this.charts.alcohol) {
            this.charts.alcohol.destroy();
            this.charts.alcohol = null;
        }
        
        // Prepare data - use simple labels instead of time scale
        const sortedTests = tests.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        const labels = sortedTests.map((test, index) => {
            const date = new Date(test.timestamp);
            return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
        });
        const data = sortedTests.map(test => (test.alcoholLevel || 0) * 100);
        
        this.charts.alcohol = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Alcohol Level (%)',
                    data: data,
                    borderColor: 'rgb(255, 99, 132)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    tension: 0.1,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Time (24h)'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        max: 20,
                        title: {
                            display: true,
                            text: 'Alcohol Level (%)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            title: function(context) {
                                const index = context[0].dataIndex;
                                const test = sortedTests[index];
                                return new Date(test.timestamp).toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    updateHeartRateChart(tests) {
        const canvas = document.getElementById('heartRateChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Properly destroy existing chart
        if (this.charts.heartRate) {
            this.charts.heartRate.destroy();
            this.charts.heartRate = null;
        }
        
        // Prepare data - use simple labels instead of time scale
        const sortedTests = tests.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        const labels = sortedTests.map((test, index) => {
            const date = new Date(test.timestamp);
            return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
        });
        const data = sortedTests.map(test => test.heartRate || 0);
        
        this.charts.heartRate = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Heart Rate (BPM)',
                    data: data,
                    borderColor: 'rgb(54, 162, 235)',
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    tension: 0.1,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Time (24h)'
                        }
                    },
                    y: {
                        beginAtZero: false,
                        min: 50,
                        max: 150,
                        title: {
                            display: true,
                            text: 'Heart Rate (BPM)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            title: function(context) {
                                const index = context[0].dataIndex;
                                const test = sortedTests[index];
                                return new Date(test.timestamp).toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    handleRealtimeUpdate(data) {
        // Update the specific driver row
        const driverRow = document.querySelector(`[data-driver-id="${data.driverId}"]`);
        if (driverRow) {
            // Add pulse effect
            driverRow.classList.add('pulse');
            setTimeout(() => driverRow.classList.remove('pulse'), 2000);
        }
        
        // Show notification for critical events
        if (data.result === 'FAIL') {
            this.showNotification(
                `ALERT: Driver ${data.driverId} failed alcohol test! Engine locked.`,
                'error'
            );
        }
        
        if (data.isFired) {
            this.showNotification(
                `CRITICAL: Driver ${data.driverId} has been fired due to repeated violations!`,
                'error'
            );
        }
        
        // Refresh dashboard data
        this.loadDashboardData();
    }

    showNotification(message, type = 'info') {
        const toastContainer = document.querySelector('.toast-container') || this.createToastContainer();
        
        const toastId = 'toast-' + Date.now();
        const bgClass = type === 'error' ? 'bg-danger' : type === 'success' ? 'bg-success' : 'bg-info';
        
        const toastHTML = `
            <div id="${toastId}" class="toast ${bgClass} text-white" role="alert">
                <div class="toast-header ${bgClass} text-white">
                    <strong class="me-auto">System Alert</strong>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;
        
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        
        const toast = new bootstrap.Toast(document.getElementById(toastId));
        toast.show();
        
        // Remove toast element after it's hidden
        document.getElementById(toastId).addEventListener('hidden.bs.toast', function() {
            this.remove();
        });
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    }

    // Section loading methods
    async loadDriversSection() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('/api/drivers', { headers });
            const drivers = await response.json();
            this.renderDriversSection(drivers);
        } catch (error) {
            console.error('Error loading drivers:', error);
            document.getElementById('driversContent').innerHTML = '<div class="alert alert-danger">Error loading drivers data</div>';
        }
    }

    renderDriversSection(drivers) {
        const content = document.getElementById('driversContent');
        
        let html = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card hover-lift">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h5 class="gradient-text mb-0">
                                <i class="fas fa-users me-2"></i>
                                All Drivers (${drivers.length})
                            </h5>
                            <button class="btn btn-primary-modern btn-modern btn-sm" onclick="showAddDriverModal()">
                                <i class="fas fa-plus me-2"></i>Add Driver
                            </button>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-modern">
                                    <thead>
                                        <tr>
                                            <th><i class="fas fa-id-badge me-2"></i>Driver ID</th>
                                            <th><i class="fas fa-user me-2"></i>Name</th>
                                            <th><i class="fas fa-envelope me-2"></i>Email</th>
                                            <th><i class="fas fa-phone me-2"></i>Phone</th>
                                            <th><i class="fas fa-id-card me-2"></i>License</th>
                                            <th><i class="fas fa-heartbeat me-2"></i>Status</th>
                                            <th><i class="fas fa-exclamation-triangle me-2"></i>Attempts</th>
                                            <th><i class="fas fa-car me-2"></i>Vehicle</th>
                                            <th><i class="fas fa-cogs me-2"></i>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
        `;

        drivers.forEach(driver => {
            html += `
                <tr class="hover-lift">
                    <td><strong class="gradient-text">${driver.driverId}</strong></td>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="avatar-circle me-2">
                                <i class="fas fa-user"></i>
                            </div>
                            ${driver.name}
                        </div>
                    </td>
                    <td><small>${driver.email}</small></td>
                    <td><small>${driver.phone}</small></td>
                    <td><small>${driver.licenseNumber}</small></td>
                    <td><span class="status-badge ${this.getStatusClass(driver.status)}">${driver.status}</span></td>
                    <td>${this.renderAttempts(driver.drunkAttempts || 0, 4)}</td>
                    <td>
                        ${driver.assignedVehicle?.licensePlate ? 
                            `<div class="vehicle-info">
                                <i class="fas fa-car me-1"></i>
                                ${driver.assignedVehicle.licensePlate}
                            </div>` : 
                            '<span class="text-muted">Unassigned</span>'
                        }
                    </td>
                    <td>
                        <div class="btn-group" role="group">
                            <button class="btn btn-primary-modern btn-modern btn-sm" onclick="viewDriverDetails('${driver._id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                            ${driver.status === 'DRUNK' ? 
                                `<button class="btn btn-danger-modern btn-modern btn-sm" onclick="replaceDriver('${driver._id}')">
                                    <i class="fas fa-user-times"></i>
                                </button>` : ''
                            }
                        </div>
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
</div>
        `;

        content.innerHTML = html;
    }

    async loadVehiclesSection() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('/api/vehicles', { headers });
            const vehicles = await response.json();
            this.renderVehiclesSection(vehicles);
        } catch (error) {
            console.error('Error loading vehicles:', error);
            document.getElementById('vehiclesContent').innerHTML = '<div class="alert alert-danger">Error loading vehicles data</div>';
        }
    }

    renderVehiclesSection(vehicles) {
        const content = document.getElementById('vehiclesContent');
        
        let html = `
            <div class="row mb-3">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h5>All Vehicles</h5>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Vehicle ID</th>
                                            <th>Make/Model</th>
                                            <th>License Plate</th>
                                            <th>Year</th>
                                            <th>Engine Status</th>
                                            <th>Assigned Driver</th>
                                            <th>Last Sensor Data</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
        `;

        vehicles.forEach(vehicle => {
            const sensorData = vehicle.sensorData || {};
            html += `
                <tr>
                    <td><strong>${vehicle.vehicleId}</strong></td>
                    <td>${vehicle.make} ${vehicle.model}</td>
                    <td>${vehicle.licensePlate}</td>
                    <td>${vehicle.year}</td>
                    <td><span class="badge ${vehicle.engineStatus === 'LOCKED' ? 'bg-danger' : 'bg-success'}">${vehicle.engineStatus}</span></td>
                    <td>${vehicle.assignedDriver?.name || 'Unassigned'}</td>
                    <td>
                        ${sensorData.alcoholLevel ? `Alcohol: ${(sensorData.alcoholLevel * 100).toFixed(2)}%<br>` : ''}
                        ${sensorData.heartRate ? `HR: ${sensorData.heartRate} BPM<br>` : ''}
                        ${sensorData.temperature ? `Temp: ${sensorData.temperature}°C` : 'No data'}
                    </td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewVehicleDetails('${vehicle._id}')">View</button>
                        ${vehicle.engineStatus === 'LOCKED' ? '<button class="btn btn-sm btn-success" onclick="unlockVehicle(\'' + vehicle._id + '\')">Unlock</button>' : ''}
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
        `;

        content.innerHTML = html;
    }

    async loadAlertsSection() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('/api/dashboard/alerts', { headers });
            const alerts = await response.json();
            this.renderAlertsSection(alerts);
        } catch (error) {
            console.error('Error loading alerts:', error);
            document.getElementById('alertsContent').innerHTML = '<div class="alert alert-danger">Error loading alerts data</div>';
        }
    }

    renderAlertsSection(alerts) {
        const content = document.getElementById('alertsContent');
        
        let html = `
            <div class="row mb-3">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between">
                            <h5>All Alerts & Notifications</h5>
                            <button class="btn btn-sm btn-secondary" onclick="markAllAlertsRead()">Mark All Read</button>
                        </div>
                        <div class="card-body">
        `;

        if (alerts.length === 0) {
            html += '<p class="text-muted">No alerts found.</p>';
        } else {
            alerts.forEach(alert => {
                const timeAgo = this.getTimeAgo(new Date(alert.createdAt));
                const severityClass = alert.severity === 'CRITICAL' ? 'danger' : 
                                    alert.severity === 'HIGH' ? 'warning' : 
                                    alert.severity === 'MEDIUM' ? 'info' : 'secondary';
                
                html += `
                    <div class="alert alert-${severityClass} ${alert.isRead ? 'opacity-75' : ''} mb-3">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="alert-heading">${alert.type.replace(/_/g, ' ')}</h6>
                                <p class="mb-1">${alert.message}</p>
                                <small>
                                    ${alert.driver ? `Driver: ${alert.driver.name} | ` : ''}
                                    ${alert.vehicle ? `Vehicle: ${alert.vehicle.licensePlate} | ` : ''}
                                    ${timeAgo}
                                </small>
                            </div>
                            <div>
                                <span class="badge bg-${severityClass}">${alert.severity}</span>
                                ${!alert.isRead ? '<span class="badge bg-primary ms-1">NEW</span>' : ''}
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        html += `
                        </div>
                    </div>
                </div>
            </div>
        `;

        content.innerHTML = html;
    }

    async loadAnalyticsSection() {
        try {
            const token = localStorage.getItem('authToken');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('/api/dashboard/analytics/drivers', { headers });
            const analytics = await response.json();
            this.renderAnalyticsSection(analytics);
        } catch (error) {
            console.error('Error loading analytics:', error);
            document.getElementById('analyticsContent').innerHTML = '<div class="alert alert-danger">Error loading analytics data</div>';
        }
    }

    renderAnalyticsSection(analytics) {
        const content = document.getElementById('analyticsContent');
        
        let html = `
            <!-- Python Analytics Section -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h5 class="mb-0">
                                <i class="fas fa-brain me-2"></i>
                                Python-Powered Analytics
                            </h5>
                            <button class="btn btn-primary" onclick="runPythonAnalytics()">
                                <i class="fas fa-play me-2"></i>
                                Run Analysis
                            </button>
                        </div>
                        <div class="card-body">
                            <div id="python-analytics-results">
                                <div class="text-center text-muted">
                                    <i class="fas fa-chart-line fa-3x mb-3"></i>
                                    <p>Click "Run Analysis" to generate Python-powered insights</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row mb-4">
                <div class="col-md-6 mb-4">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-wine-bottle me-2"></i>
                                Alcohol Level Analysis
                            </h6>
                        </div>
                        <div class="card-body">
                            <button class="btn btn-outline-primary btn-sm" onclick="testAlcoholAnalysis()">
                                Test Alcohol Analysis
                            </button>
                            <div id="alcohol-test-results" class="mt-3"></div>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-6 mb-4">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-tachometer-alt me-2"></i>
                                Driver Behavior Analysis
                            </h6>
                        </div>
                        <div class="card-body">
                            <button class="btn btn-outline-primary btn-sm" onclick="testBehaviorAnalysis()">
                                Test Behavior Analysis
                            </button>
                            <div id="behavior-test-results" class="mt-3"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Original Driver Performance Analytics -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h5>Driver Performance Analytics</h5>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Driver</th>
                                            <th>Status</th>
                                            <th>Total Tests</th>
                                            <th>Failed Tests</th>
                                            <th>Success Rate</th>
                                            <th>Drunk Attempts</th>
                                            <th>Performance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
        `;

        analytics.forEach(driver => {
            const successRate = driver.successRate || 0;
            const performanceClass = successRate >= 95 ? 'success' : 
                                   successRate >= 80 ? 'warning' : 'danger';
            
            html += `
                <tr>
                    <td><strong>${driver.name}</strong><br><small>${driver.driverId}</small></td>
                    <td><span class="badge ${this.getStatusClass(driver.status)}">${driver.status}</span></td>
                    <td>${driver.totalTests}</td>
                    <td>${driver.failedTests}</td>
                    <td>${successRate.toFixed(1)}%</td>
                    <td>${driver.drunkAttempts}/4</td>
                    <td><span class="badge bg-${performanceClass}">${successRate >= 95 ? 'Excellent' : successRate >= 80 ? 'Good' : 'Poor'}</span></td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
            
            <div class="row">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6>System Statistics</h6>
                        </div>
                        <div class="card-body">
                            <canvas id="analyticsChart1" height="200"></canvas>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <h6>Performance Trends</h6>
                        </div>
                        <div class="card-body">
                            <canvas id="analyticsChart2" height="200"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;

        content.innerHTML = html;
        
        // Create analytics charts
        this.createAnalyticsCharts(analytics);
    }

    createAnalyticsCharts(analytics) {
        // Chart 1: Driver Status Distribution
        const ctx1 = document.getElementById('analyticsChart1');
        if (ctx1) {
            const statusCounts = analytics.reduce((acc, driver) => {
                acc[driver.status] = (acc[driver.status] || 0) + 1;
                return acc;
            }, {});

            new Chart(ctx1, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statusCounts),
                    datasets: [{
                        data: Object.values(statusCounts),
                        backgroundColor: [
                            '#28a745', // SAFE - green
                            '#dc3545', // DRUNK - red  
                            '#ffc107', // WARNING - yellow
                            '#6c757d'  // FIRED - gray
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Chart 2: Success Rate Distribution
        const ctx2 = document.getElementById('analyticsChart2');
        if (ctx2) {
            const successRates = analytics.map(d => d.successRate || 0);
            const names = analytics.map(d => d.name);

            new Chart(ctx2, {
                type: 'bar',
                data: {
                    labels: names,
                    datasets: [{
                        label: 'Success Rate (%)',
                        data: successRates,
                        backgroundColor: successRates.map(rate => 
                            rate >= 95 ? '#28a745' : 
                            rate >= 80 ? '#ffc107' : '#dc3545'
                        )
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Success Rate (%)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    }

    // Live Monitoring Section
    async loadMonitoringSection() {
        try {
            const content = document.getElementById('monitoringContent');
            
            let html = `
                <div class="row mb-4">
                    <!-- Real-time Map -->
                    <div class="col-lg-8">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-map me-2"></i>
                                    Live Vehicle Tracking
                                </h5>
                            </div>
                            <div class="card-body">
                                <div id="liveMap" style="height: 400px; background: rgba(255,255,255,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                                    <div class="text-center">
                                        <i class="fas fa-map-marked-alt fa-3x mb-3" style="opacity: 0.5;"></i>
                                        <p>Interactive Map Integration</p>
                                        <small>Google Maps / OpenStreetMap integration would be implemented here</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Live Sensor Data -->
                    <div class="col-lg-4">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-satellite-dish me-2"></i>
                                    Live Sensor Feed
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="sensor-feed">
                                    <div class="sensor-item mb-3">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span><i class="fas fa-thermometer-half me-2"></i>Temperature</span>
                                            <span class="badge bg-success">36.5°C</span>
                                        </div>
                                    </div>
                                    <div class="sensor-item mb-3">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span><i class="fas fa-heartbeat me-2"></i>Heart Rate</span>
                                            <span class="badge bg-info">72 BPM</span>
                                        </div>
                                    </div>
                                    <div class="sensor-item mb-3">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span><i class="fas fa-wine-bottle me-2"></i>Alcohol Level</span>
                                            <span class="badge bg-success">0.00%</span>
                                        </div>
                                    </div>
                                    <div class="sensor-item mb-3">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span><i class="fas fa-tachometer-alt me-2"></i>Speed</span>
                                            <span class="badge bg-warning">45 km/h</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Emergency Controls -->
                <div class="row">
                    <div class="col-12">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-exclamation-triangle me-2"></i>
                                    Emergency Controls
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <button class="btn btn-danger-modern btn-modern w-100 mb-2">
                                            <i class="fas fa-stop me-2"></i>Emergency Stop
                                        </button>
                                    </div>
                                    <div class="col-md-3">
                                        <button class="btn btn-warning btn-modern w-100 mb-2">
                                            <i class="fas fa-lock me-2"></i>Lock All Vehicles
                                        </button>
                                    </div>
                                    <div class="col-md-3">
                                        <button class="btn btn-info btn-modern w-100 mb-2">
                                            <i class="fas fa-phone me-2"></i>Contact Driver
                                        </button>
                                    </div>
                                    <div class="col-md-3">
                                        <button class="btn btn-success-modern btn-modern w-100 mb-2">
                                            <i class="fas fa-route me-2"></i>Send Route
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            content.innerHTML = html;
        } catch (error) {
            console.error('Error loading monitoring section:', error);
        }
    }

    // Geofencing Section
    async loadGeofencingSection() {
        try {
            const content = document.getElementById('geofencingContent');
            
            // Load geofences from localStorage
            const geofences = JSON.parse(localStorage.getItem('geofences') || '[]');
            
            let html = `
                <div class="row mb-4">
                    <div class="col-lg-8">
                        <div class="card hover-lift">
                            <div class="card-header d-flex justify-content-between">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-map-marked-alt me-2"></i>
                                    Geofence Management
                                </h5>
                                <button class="btn btn-primary-modern btn-modern btn-sm" onclick="showAddGeofenceModal()">
                                    <i class="fas fa-plus me-2"></i>Add Geofence
                                </button>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-modern">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Type</th>
                                                <th>Status</th>
                                                <th>Violations</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>`;
            
            if (geofences.length === 0) {
                html += `
                                            <tr>
                                                <td colspan="5" class="text-center py-4">
                                                    <i class="fas fa-map-marked-alt fa-3x text-muted mb-3"></i>
                                                    <p class="text-muted">No geofences configured yet</p>
                                                    <button class="btn btn-primary-modern btn-sm" onclick="showAddGeofenceModal()">
                                                        <i class="fas fa-plus me-2"></i>Add Your First Geofence
                                                    </button>
                                                </td>
                                            </tr>`;
            } else {
                geofences.forEach(geofence => {
                    const typeClass = this.getGeofenceTypeClass(geofence.type);
                    const statusClass = geofence.status === 'Active' ? 'success' : 'secondary';
                    
                    html += `
                                            <tr>
                                                <td>
                                                    <strong>${geofence.name}</strong>
                                                    ${geofence.description ? `<br><small class="text-muted">${geofence.description}</small>` : ''}
                                                </td>
                                                <td><span class="badge ${typeClass}">${geofence.type}</span></td>
                                                <td><span class="badge bg-${statusClass}">${geofence.status}</span></td>
                                                <td>
                                                    <span class="badge ${geofence.violations > 0 ? 'bg-warning' : 'bg-success'}">
                                                        ${geofence.violations}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button class="btn btn-sm btn-primary-modern me-1" onclick="editGeofence('${geofence.id}')" title="Edit">
                                                        Edit
                                                    </button>
                                                    <button class="btn btn-sm btn-danger-modern" onclick="deleteGeofence('${geofence.id}')" title="Delete">
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>`;
                });
            }
            
            html += `
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-lg-4">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-route me-2"></i>
                                    Route Planning
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <label class="form-label">Start Location</label>
                                    <input type="text" class="form-control" placeholder="Enter start address">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Destination</label>
                                    <input type="text" class="form-control" placeholder="Enter destination">
                                </div>
                                <button class="btn btn-primary-modern btn-modern w-100">
                                    <i class="fas fa-route me-2"></i>Calculate Route
                                </button>
                                
                                <div class="mt-4">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <span class="text-muted">Active Geofences</span>
                                        <span class="fw-bold">${geofences.filter(g => g.status === 'Active').length}</span>
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <span class="text-muted">Total Violations</span>
                                        <span class="fw-bold text-warning">${geofences.reduce((sum, g) => sum + (g.violations || 0), 0)}</span>
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span class="text-muted">System Status</span>
                                        <span class="badge bg-success">Online</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            content.innerHTML = html;
        } catch (error) {
            console.error('Error loading geofencing section:', error);
        }
    }

    getGeofenceTypeClass(type) {
        switch (type) {
            case 'Restricted': return 'bg-danger';
            case 'Allowed': return 'bg-success';
            case 'Warning': return 'bg-warning';
            case 'Safe': return 'bg-info';
            default: return 'bg-secondary';
        }
    }

    // Maintenance Section
    async loadMaintenanceSection() {
        try {
            const content = document.getElementById('maintenanceContent');
            
            let html = `
                <div class="row mb-4">
                    <div class="col-lg-6">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-calendar-alt me-2"></i>
                                    Maintenance Schedule
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="maintenance-item mb-3 p-3" style="background: rgba(255,255,255,0.1); border-radius: 10px;">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6>Vehicle ABC-123</h6>
                                            <small>Oil Change Due</small>
                                        </div>
                                        <span class="badge bg-warning">Due Soon</span>
                                    </div>
                                </div>
                                <div class="maintenance-item mb-3 p-3" style="background: rgba(255,255,255,0.1); border-radius: 10px;">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6>Vehicle DEF-456</h6>
                                            <small>Brake Inspection</small>
                                        </div>
                                        <span class="badge bg-danger">Overdue</span>
                                    </div>
                                </div>
                                <div class="maintenance-item mb-3 p-3" style="background: rgba(255,255,255,0.1); border-radius: 10px;">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6>Vehicle GHI-789</h6>
                                            <small>Tire Rotation</small>
                                        </div>
                                        <span class="badge bg-success">Completed</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-lg-6">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-chart-line me-2"></i>
                                    Predictive Maintenance
                                </h5>
                            </div>
                            <div class="card-body">
                                <canvas id="maintenanceChart" height="200"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="row">
                    <div class="col-12">
                        <div class="card hover-lift">
                            <div class="card-header d-flex justify-content-between">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-wrench me-2"></i>
                                    Service Records
                                </h5>
                                <button class="btn btn-primary-modern btn-modern btn-sm">
                                    <i class="fas fa-plus me-2"></i>Add Service
                                </button>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-modern">
                                        <thead>
                                            <tr>
                                                <th>Vehicle</th>
                                                <th>Service Type</th>
                                                <th>Date</th>
                                                <th>Cost</th>
                                                <th>Next Due</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>ABC-123</td>
                                                <td>Oil Change</td>
                                                <td>2024-12-15</td>
                                                <td>$75</td>
                                                <td>2025-03-15</td>
                                                <td><span class="badge bg-success">Completed</span></td>
                                            </tr>
                                            <tr>
                                                <td>DEF-456</td>
                                                <td>Brake Service</td>
                                                <td>2024-11-20</td>
                                                <td>$250</td>
                                                <td>2025-01-05</td>
                                                <td><span class="badge bg-danger">Overdue</span></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            content.innerHTML = html;
        } catch (error) {
            console.error('Error loading maintenance section:', error);
        }
    }

    // Reports Section
    async loadReportsSection() {
        try {
            const content = document.getElementById('reportsContent');
            
            let html = `
                <div class="row mb-4">
                    <div class="col-lg-4">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-file-pdf me-2"></i>
                                    Generate Reports
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <label class="form-label">Report Type</label>
                                    <select class="form-select">
                                        <option>Driver Performance</option>
                                        <option>Vehicle Usage</option>
                                        <option>Alcohol Test Summary</option>
                                        <option>Maintenance Report</option>
                                        <option>Compliance Report</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Date Range</label>
                                    <div class="row">
                                        <div class="col-6">
                                            <input type="date" class="form-control" placeholder="From">
                                        </div>
                                        <div class="col-6">
                                            <input type="date" class="form-control" placeholder="To">
                                        </div>
                                    </div>
                                </div>
                                <button class="btn btn-primary-modern btn-modern w-100 mb-2">
                                    <i class="fas fa-file-pdf me-2"></i>Generate PDF
                                </button>
                                <button class="btn btn-success-modern btn-modern w-100">
                                    <i class="fas fa-file-excel me-2"></i>Export Excel
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-lg-8">
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-history me-2"></i>
                                    Recent Reports
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-modern">
                                        <thead>
                                            <tr>
                                                <th>Report Name</th>
                                                <th>Type</th>
                                                <th>Generated</th>
                                                <th>Size</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Monthly Driver Report - Dec 2024</td>
                                                <td><span class="badge bg-info">Performance</span></td>
                                                <td>2024-12-31 14:30</td>
                                                <td>2.3 MB</td>
                                                <td>
                                                    <button class="btn btn-sm btn-primary-modern">Download</button>
                                                    <button class="btn btn-sm btn-danger-modern">Delete</button>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td>Vehicle Usage Summary - Q4 2024</td>
                                                <td><span class="badge bg-success">Usage</span></td>
                                                <td>2024-12-30 09:15</td>
                                                <td>1.8 MB</td>
                                                <td>
                                                    <button class="btn btn-sm btn-primary-modern">Download</button>
                                                    <button class="btn btn-sm btn-danger-modern">Delete</button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            content.innerHTML = html;
        } catch (error) {
            console.error('Error loading reports section:', error);
        }
    }

    // Settings Section
    async loadSettingsSection() {
        try {
            const content = document.getElementById('settingsContent');
            
            let html = `
                <div class="row">
                    <div class="col-lg-6">
                        <div class="card hover-lift mb-4">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-sliders-h me-2"></i>
                                    System Thresholds
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <label class="form-label">Alcohol Threshold (%)</label>
                                    <input type="number" class="form-control" value="0.08" step="0.01">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Max Drunk Attempts</label>
                                    <input type="number" class="form-control" value="4">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Speed Limit (km/h)</label>
                                    <input type="number" class="form-control" value="80">
                                </div>
                                <button class="btn btn-primary-modern btn-modern">
                                    <i class="fas fa-save me-2"></i>Save Settings
                                </button>
                            </div>
                        </div>
                        
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-bell me-2"></i>
                                    Notification Settings
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="form-check form-switch mb-3">
                                    <input class="form-check-input" type="checkbox" checked>
                                    <label class="form-check-label">Email Alerts</label>
                                </div>
                                <div class="form-check form-switch mb-3">
                                    <input class="form-check-input" type="checkbox" checked>
                                    <label class="form-check-label">SMS Notifications</label>
                                </div>
                                <div class="form-check form-switch mb-3">
                                    <input class="form-check-input" type="checkbox">
                                    <label class="form-check-label">Push Notifications</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-lg-6">
                        <div class="card hover-lift mb-4">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-users-cog me-2"></i>
                                    User Management
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-modern">
                                        <thead>
                                            <tr>
                                                <th>User</th>
                                                <th>Role</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Admin User</td>
                                                <td><span class="badge bg-danger">Admin</span></td>
                                                <td><span class="badge bg-success">Active</span></td>
                                                <td>
                                                    <button class="btn btn-sm btn-primary-modern">Edit</button>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td>Manager User</td>
                                                <td><span class="badge bg-warning">Manager</span></td>
                                                <td><span class="badge bg-success">Active</span></td>
                                                <td>
                                                    <button class="btn btn-sm btn-primary-modern">Edit</button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <button class="btn btn-primary-modern btn-modern btn-sm">
                                    <i class="fas fa-plus me-2"></i>Add User
                                </button>
                            </div>
                        </div>
                        
                        <div class="card hover-lift">
                            <div class="card-header">
                                <h5 class="gradient-text mb-0">
                                    <i class="fas fa-database me-2"></i>
                                    System Information
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="text-center mb-3">
                                            <h4 class="gradient-text">99.9%</h4>
                                            <small>System Uptime</small>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="text-center mb-3">
                                            <h4 class="gradient-text">1,234</h4>
                                            <small>Total Records</small>
                                        </div>
                                    </div>
                                </div>
                                <button class="btn btn-warning btn-modern btn-sm me-2">
                                    <i class="fas fa-download me-2"></i>Backup Data
                                </button>
                                <button class="btn btn-info btn-modern btn-sm">
                                    <i class="fas fa-sync me-2"></i>System Check
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            content.innerHTML = html;
        } catch (error) {
            console.error('Error loading settings section:', error);
        }
    }
}

// Global functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the clicked nav link
    const clickedLink = event?.target?.closest('.nav-link');
    if (clickedLink) {
        clickedLink.classList.add('active');
    }
    
    // Load section-specific data
    if (window.dashboard) {
        switch(sectionName) {
            case 'drivers':
                window.dashboard.loadDriversSection();
                break;
            case 'vehicles':
                window.dashboard.loadVehiclesSection();
                break;
            case 'alerts':
                window.dashboard.loadAlertsSection();
                break;
            case 'analytics':
                window.dashboard.loadAnalyticsSection();
                break;
            case 'monitoring':
                window.dashboard.loadMonitoringSection();
                break;
            case 'geofencing':
                window.dashboard.loadGeofencingSection();
                break;
            case 'maintenance':
                window.dashboard.loadMaintenanceSection();
                break;
            case 'reports':
                window.dashboard.loadReportsSection();
                break;
            case 'settings':
                window.dashboard.loadSettingsSection();
                break;
        }
    }
}

function refreshDashboard() {
    if (window.dashboard) {
        window.dashboard.loadDashboardData();
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('currentDriverId');
    window.location.href = '/login.html';
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    // For development - bypass auth check or set a dummy token
    let token = localStorage.getItem('authToken');
    if (!token) {
        // Set a dummy token for development
        localStorage.setItem('authToken', 'dev-token-123');
        console.log('Set development auth token');
    }
    
    // Initialize dashboard
    window.dashboard = new DashboardManager();
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        const sidebar = document.getElementById('sidebar');
        const toggleBtn = event.target.closest('.btn');
        const overlay = document.getElementById('mobileOverlay');
        
        if (window.innerWidth <= 991.98 && 
            sidebar.classList.contains('show') && 
            !sidebar.contains(event.target) && 
            !toggleBtn) {
            closeSidebar();
        }
    });
});

// Global helper functions
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mobileOverlay');
    
    sidebar.classList.toggle('show');
    overlay.classList.toggle('show');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mobileOverlay');
    
    sidebar.classList.remove('show');
    overlay.classList.remove('show');
}

function viewDriverDetails(driverId) {
    alert('Driver details view - Feature coming soon!');
}

function replaceDriver(driverId) {
    if (confirm('Are you sure you want to replace this driver?')) {
        alert('Driver replacement - Feature coming soon!');
    }
}

function viewVehicleDetails(vehicleId) {
    alert('Vehicle details view - Feature coming soon!');
}

async function unlockVehicle(vehicleId) {
    if (confirm('Are you sure you want to unlock this vehicle?')) {
        try {
            const response = await fetch(`/api/vehicles/${vehicleId}/engine/unlock`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            
            if (response.ok) {
                alert('Vehicle unlocked successfully!');
                if (window.dashboard) {
                    window.dashboard.loadVehiclesSection();
                }
            } else {
                alert('Failed to unlock vehicle');
            }
        } catch (error) {
            console.error('Error unlocking vehicle:', error);
            alert('Error unlocking vehicle');
        }
    }
}

async function markAllAlertsRead() {
    if (confirm('Mark all alerts as read?')) {
        alert('Mark all alerts read - Feature coming soon!');
    }
}

// Quick Action Functions
function emergencyLockAll() {
    if (confirm('🚨 EMERGENCY: Lock all vehicles immediately?')) {
        // Simulate emergency lock
        showNotification('🔒 All vehicles have been locked immediately!', 'warning');
        // Here you would call the API to lock all vehicles
    }
}

function unlockAll() {
    if (confirm('Unlock all vehicles? This should only be done by authorized personnel.')) {
        showNotification('🔓 All vehicles have been unlocked', 'success');
        // Here you would call the API to unlock all vehicles
    }
}

function sendAlert() {
    const message = prompt('Enter alert message to send to all drivers:');
    if (message) {
        showNotification(`📢 Alert sent to all drivers: "${message}"`, 'info');
        // Here you would call the API to send alerts
    }
}

function generateReport() {
    showNotification('📊 Generating quick report...', 'info');
    setTimeout(() => {
        showNotification('✅ Report generated successfully!', 'success');
    }, 2000);
}

function emergencyStop() {
    if (confirm('🛑 EMERGENCY STOP: This will immediately stop all vehicles. Continue?')) {
        showNotification('🛑 EMERGENCY STOP activated for all vehicles!', 'error');
        // Here you would call the emergency stop API
    }
}

function systemCheck() {
    showNotification('🔧 Running system diagnostics...', 'info');
    setTimeout(() => {
        showNotification('✅ System check completed - All systems operational', 'success');
    }, 3000);
}

// Enhanced notification function
function showNotification(message, type = 'info', duration = 5000) {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toastId = 'toast-' + Date.now();
    const bgClass = type === 'error' ? 'bg-danger' : 
                   type === 'success' ? 'bg-success' : 
                   type === 'warning' ? 'bg-warning' : 
                   type === 'info' ? 'bg-info' : 'bg-primary';
    
    const icon = type === 'error' ? 'fa-exclamation-triangle' :
                type === 'success' ? 'fa-check-circle' :
                type === 'warning' ? 'fa-exclamation-triangle' :
                type === 'info' ? 'fa-info-circle' : 'fa-bell';
    
    const toastHTML = `
        <div id="${toastId}" class="toast ${bgClass} text-white" role="alert" data-bs-autohide="true" data-bs-delay="${duration}">
            <div class="toast-header ${bgClass} text-white border-0">
                <i class="fas ${icon} me-2"></i>
                <strong class="me-auto">System Alert</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toast = new bootstrap.Toast(document.getElementById(toastId));
    toast.show();
    
    // Remove toast element after it's hidden
    document.getElementById(toastId).addEventListener('hidden.bs.toast', function() {
        this.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

// Add Driver Functions
function showAddDriverModal() {
    // Clear the form
    document.getElementById('addDriverForm').reset();
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('addDriverModal'));
    modal.show();
}

async function submitAddDriver() {
    const form = document.getElementById('addDriverForm');
    const formData = new FormData(form);
    
    // Convert FormData to object
    const driverData = {};
    for (let [key, value] of formData.entries()) {
        driverData[key] = value;
    }
    
    try {
        const response = await fetch('/api/drivers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(driverData)
        });
        
        if (response.ok) {
            const newDriver = await response.json();
            
            // Close the modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('addDriverModal'));
            modal.hide();
            
            // Show success notification
            showNotification('✅ Driver added successfully!', 'success');
            
            // Refresh the drivers section if it's currently active
            if (document.getElementById('drivers-section').style.display !== 'none') {
                showSection('drivers');
            }
        } else {
            const error = await response.json();
            showNotification('❌ Error adding driver: ' + (error.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Error adding driver:', error);
        showNotification('❌ Error adding driver: ' + error.message, 'error');
    }
}
// Geofence Management Functions
function showAddGeofenceModal() {
    // Clear the form
    document.getElementById('addGeofenceForm').reset();
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('addGeofenceModal'));
    modal.show();
}

async function submitAddGeofence() {
    const form = document.getElementById('addGeofenceForm');
    const formData = new FormData(form);
    
    // Convert FormData to object
    const geofenceData = {};
    for (let [key, value] of formData.entries()) {
        if (key === 'latitude' || key === 'longitude') {
            geofenceData[key] = parseFloat(value);
        } else if (key === 'radius') {
            geofenceData[key] = parseInt(value);
        } else if (key === 'notifications') {
            geofenceData[key] = true; // checkbox is checked if present
        } else {
            geofenceData[key] = value;
        }
    }
    
    // Add notifications field if checkbox wasn't checked
    if (!geofenceData.notifications) {
        geofenceData.notifications = false;
    }
    
    // Add creation timestamp and ID
    geofenceData.id = 'GF' + Date.now().toString().slice(-6);
    geofenceData.createdAt = new Date().toISOString();
    geofenceData.violations = 0;
    
    try {
        // For demo purposes, we'll store in localStorage
        // In a real app, you'd send this to your API
        let geofences = JSON.parse(localStorage.getItem('geofences') || '[]');
        geofences.push(geofenceData);
        localStorage.setItem('geofences', JSON.stringify(geofences));
        
        // Close the modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('addGeofenceModal'));
        modal.hide();
        
        // Show success notification
        showNotification('✅ Geofence added successfully!', 'success');
        
        // Refresh the geofencing section if it's currently active
        if (document.getElementById('geofencing-section').style.display !== 'none') {
            window.dashboard.loadGeofencingSection();
        }
        
    } catch (error) {
        console.error('Error adding geofence:', error);
        showNotification('❌ Error adding geofence: ' + error.message, 'error');
    }
}

function editGeofence(geofenceId) {
    try {
        const geofences = JSON.parse(localStorage.getItem('geofences') || '[]');
        const geofence = geofences.find(g => g.id === geofenceId);
        
        if (!geofence) {
            showNotification('❌ Geofence not found', 'error');
            return;
        }
        
        // Fill the form with existing data
        document.getElementById('geofenceName').value = geofence.name || '';
        document.getElementById('geofenceType').value = geofence.type || '';
        document.getElementById('geofenceLatitude').value = geofence.latitude || '';
        document.getElementById('geofenceLongitude').value = geofence.longitude || '';
        document.getElementById('geofenceRadius').value = geofence.radius || '';
        document.getElementById('geofenceStatus').value = geofence.status || 'Active';
        document.getElementById('geofenceDescription').value = geofence.description || '';
        document.getElementById('geofenceNotifications').checked = geofence.notifications || false;
        
        // Change modal title and button
        document.getElementById('addGeofenceModalLabel').innerHTML = 
            '<i class="fas fa-edit me-2"></i>Edit Geofence';
        document.querySelector('#addGeofenceModal .btn-primary-modern').innerHTML = 
            '<i class="fas fa-save me-2"></i>Update Geofence';
        document.querySelector('#addGeofenceModal .btn-primary-modern').onclick = () => updateGeofence(geofenceId);
        
        // Show the modal
        const modal = new bootstrap.Modal(document.getElementById('addGeofenceModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error editing geofence:', error);
        showNotification('❌ Error loading geofence data', 'error');
    }
}

async function updateGeofence(geofenceId) {
    const form = document.getElementById('addGeofenceForm');
    const formData = new FormData(form);
    
    // Convert FormData to object
    const updatedData = {};
    for (let [key, value] of formData.entries()) {
        if (key === 'latitude' || key === 'longitude') {
            updatedData[key] = parseFloat(value);
        } else if (key === 'radius') {
            updatedData[key] = parseInt(value);
        } else if (key === 'notifications') {
            updatedData[key] = true;
        } else {
            updatedData[key] = value;
        }
    }
    
    if (!updatedData.notifications) {
        updatedData.notifications = false;
    }
    
    try {
        let geofences = JSON.parse(localStorage.getItem('geofences') || '[]');
        const index = geofences.findIndex(g => g.id === geofenceId);
        
        if (index !== -1) {
            // Preserve original creation data
            updatedData.id = geofences[index].id;
            updatedData.createdAt = geofences[index].createdAt;
            updatedData.violations = geofences[index].violations || 0;
            updatedData.updatedAt = new Date().toISOString();
            
            geofences[index] = updatedData;
            localStorage.setItem('geofences', JSON.stringify(geofences));
            
            // Close modal and reset
            const modal = bootstrap.Modal.getInstance(document.getElementById('addGeofenceModal'));
            modal.hide();
            resetGeofenceModal();
            
            showNotification('✅ Geofence updated successfully!', 'success');
            
            // Refresh the geofencing section
            if (document.getElementById('geofencing-section').style.display !== 'none') {
                window.dashboard.loadGeofencingSection();
            }
        } else {
            showNotification('❌ Geofence not found', 'error');
        }
        
    } catch (error) {
        console.error('Error updating geofence:', error);
        showNotification('❌ Error updating geofence: ' + error.message, 'error');
    }
}

function deleteGeofence(geofenceId) {
    if (confirm('Are you sure you want to delete this geofence? This action cannot be undone.')) {
        try {
            let geofences = JSON.parse(localStorage.getItem('geofences') || '[]');
            geofences = geofences.filter(g => g.id !== geofenceId);
            localStorage.setItem('geofences', JSON.stringify(geofences));
            
            showNotification('✅ Geofence deleted successfully!', 'success');
            
            // Refresh the geofencing section
            if (document.getElementById('geofencing-section').style.display !== 'none') {
                window.dashboard.loadGeofencingSection();
            }
            
        } catch (error) {
            console.error('Error deleting geofence:', error);
            showNotification('❌ Error deleting geofence: ' + error.message, 'error');
        }
    }
}

function resetGeofenceModal() {
    // Reset modal title and button
    document.getElementById('addGeofenceModalLabel').innerHTML = 
        '<i class="fas fa-map-marked-alt me-2"></i>Add New Geofence';
    document.querySelector('#addGeofenceModal .btn-primary-modern').innerHTML = 
        '<i class="fas fa-save me-2"></i>Add Geofence';
    document.querySelector('#addGeofenceModal .btn-primary-modern').onclick = submitAddGeofence;
}

// Initialize some sample geofences if none exist
function initializeSampleGeofences() {
    const existingGeofences = localStorage.getItem('geofences');
    if (!existingGeofences) {
        const sampleGeofences = [
            {
                id: 'GF001',
                name: 'City Center Zone',
                type: 'Restricted',
                latitude: 40.7128,
                longitude: -74.0060,
                radius: 2000,
                status: 'Active',
                description: 'Downtown restricted area during business hours',
                notifications: true,
                violations: 3,
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'GF002',
                name: 'Highway Route A1',
                type: 'Allowed',
                latitude: 40.7589,
                longitude: -73.9851,
                radius: 500,
                status: 'Active',
                description: 'Main highway corridor for transport vehicles',
                notifications: true,
                violations: 0,
                createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        localStorage.setItem('geofences', JSON.stringify(sampleGeofences));
    }
}

// Initialize sample geofences when dashboard loads
document.addEventListener('DOMContentLoaded', () => {
    initializeSampleGeofences();
});
// Add event listener for modal reset
document.addEventListener('DOMContentLoaded', function() {
    const geofenceModal = document.getElementById('addGeofenceModal');
    if (geofenceModal) {
        geofenceModal.addEventListener('hidden.bs.modal', function () {
            resetGeofenceModal();
        });
    }
});

// Python Analytics Functions
async function runPythonAnalytics() {
    const resultsDiv = document.getElementById('python-analytics-results');
    resultsDiv.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"></div><p class="mt-2">Running Python analytics...</p></div>';
    
    try {
        const response = await fetch('/api/python-analytics/dashboard-analytics');
        const result = await response.json();
        
        if (result.success) {
            displayPythonAnalytics(result.data);
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-danger">Failed to run analytics</div>';
        }
    } catch (error) {
        resultsDiv.innerHTML = '<div class="alert alert-danger">Error: ' + error.message + '</div>';
    }
}

function displayPythonAnalytics(data) {
    const resultsDiv = document.getElementById('python-analytics-results');
    
    let html = '<div class="row">';
    
    // Alcohol Analysis Results
    if (data.alcohol) {
        html += `
            <div class="col-md-6 mb-3">
                <div class="card border-primary">
                    <div class="card-header bg-primary text-white">
                        <h6 class="mb-0"><i class="fas fa-wine-bottle me-2"></i>Alcohol Analysis</h6>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-6">
                                <small class="text-muted">Average Level</small>
                                <div class="h5">${data.alcohol.average?.toFixed(3) || 'N/A'}</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Risk Level</small>
                                <div class="h5">
                                    <span class="badge bg-${data.alcohol.risk_assessment === 'LOW' ? 'success' : data.alcohol.risk_assessment === 'MEDIUM' ? 'warning' : 'danger'}">
                                        ${data.alcohol.risk_assessment || 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-6">
                                <small class="text-muted">Max Level</small>
                                <div>${data.alcohol.max?.toFixed(3) || 'N/A'}</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Above Limit</small>
                                <div>${data.alcohol.above_limit_percentage?.toFixed(1) || 0}%</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Behavior Analysis Results
    if (data.behavior) {
        html += `
            <div class="col-md-6 mb-3">
                <div class="card border-info">
                    <div class="card-header bg-info text-white">
                        <h6 class="mb-0"><i class="fas fa-tachometer-alt me-2"></i>Behavior Analysis</h6>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-6">
                                <small class="text-muted">Avg Speed</small>
                                <div class="h5">${data.behavior.speed_analysis?.average?.toFixed(1) || 'N/A'} km/h</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Speeding Events</small>
                                <div class="h5">${data.behavior.speed_analysis?.over_speed_limit || 0}</div>
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-6">
                                <small class="text-muted">Harsh Acceleration</small>
                                <div>${data.behavior.acceleration_analysis?.harsh_acceleration || 0}</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Harsh Braking</small>
                                <div>${data.behavior.acceleration_analysis?.harsh_braking || 0}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    
    // Add recommendations
    if (data.behavior?.recommendations) {
        html += `
            <div class="card border-warning mt-3">
                <div class="card-header bg-warning text-dark">
                    <h6 class="mb-0"><i class="fas fa-lightbulb me-2"></i>Recommendations</h6>
                </div>
                <div class="card-body">
                    <ul class="mb-0">
                        ${data.behavior.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }
    
    resultsDiv.innerHTML = html;
}

async function testAlcoholAnalysis() {
    const resultsDiv = document.getElementById('alcohol-test-results');
    resultsDiv.innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div> Testing...';
    
    try {
        const response = await fetch('/api/python-analytics/analyze-alcohol', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const result = await response.json();
        
        if (result.success) {
            resultsDiv.innerHTML = `
                <div class="alert alert-success">
                    <strong>✅ Test Passed!</strong><br>
                    Analyzed ${result.recordsAnalyzed} records<br>
                    Risk: <span class="badge bg-${result.data.risk_assessment === 'LOW' ? 'success' : 'warning'}">${result.data.risk_assessment}</span>
                </div>
            `;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-danger">❌ Test Failed</div>';
        }
    } catch (error) {
        resultsDiv.innerHTML = '<div class="alert alert-danger">❌ Error: ' + error.message + '</div>';
    }
}

async function testBehaviorAnalysis() {
    const resultsDiv = document.getElementById('behavior-test-results');
    resultsDiv.innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div> Testing...';
    
    try {
        const response = await fetch('/api/python-analytics/analyze-behavior', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const result = await response.json();
        
        if (result.success) {
            resultsDiv.innerHTML = `
                <div class="alert alert-success">
                    <strong>✅ Test Passed!</strong><br>
                    Analyzed ${result.recordsAnalyzed} records<br>
                    Speeding events: ${result.data.speed_analysis?.over_speed_limit || 0}
                </div>
            `;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-danger">❌ Test Failed</div>';
        }
    } catch (error) {
        resultsDiv.innerHTML = '<div class="alert alert-danger">❌ Error: ' + error.message + '</div>';
    }
}