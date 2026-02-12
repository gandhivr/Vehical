// Driver Portal JavaScript
class DriverPortal {
    constructor() {
        this.driverId = this.getDriverId();
        this.socket = null;
        this.init();
    }

    getDriverId() {
        // Get driver ID from URL parameter or localStorage
        const urlParams = new URLSearchParams(window.location.search);
        const driverIdFromUrl = urlParams.get('driverId');
        
        if (driverIdFromUrl) {
            localStorage.setItem('currentDriverId', driverIdFromUrl);
            return driverIdFromUrl;
        }
        
        return localStorage.getItem('currentDriverId') || 'DR001'; // Default for demo
    }

    async init() {
        try {
            this.updateTime();
            setInterval(() => this.updateTime(), 1000);
            
            await this.loadDriverData();
            await this.loadTests();
            await this.loadVehicleInfo();
            await this.loadAlerts();
            
            this.initializeSocket();
        } catch (error) {
            console.error('Error initializing driver portal:', error);
            this.showError('Failed to load driver data');
        }
    }

    updateTime() {
        const now = new Date();
        document.getElementById('currentTime').textContent = now.toLocaleString();
    }

    async loadDriverData() {
        try {
            const response = await fetch(`/api/drivers`);
            const drivers = await response.json();
            
            const driver = drivers.find(d => d.driverId === this.driverId);
            if (!driver) {
                throw new Error('Driver not found');
            }

            // Update driver info
            document.getElementById('driverName').textContent = driver.name;
            document.getElementById('driverStatus').textContent = driver.status;
            document.getElementById('drunkAttempts').textContent = driver.drunkAttempts;
            
            // Update status card color based on status
            const statusCard = document.querySelector('#driverStatus').closest('.stats-card');
            statusCard.className = 'stats-card ' + this.getStatusCardClass(driver.status);
            
            // Update assigned vehicle
            if (driver.assignedVehicle) {
                const vehicleResponse = await fetch(`/api/vehicles`);
                const vehicles = await vehicleResponse.json();
                const vehicle = vehicles.find(v => v._id === driver.assignedVehicle);
                document.getElementById('assignedVehicle').textContent = 
                    vehicle ? vehicle.plateNumber || vehicle.vehicleId : 'N/A';
            }

            // Load profile info
            this.displayProfile(driver);
            
        } catch (error) {
            console.error('Error loading driver data:', error);
            this.showError('Failed to load driver information');
        }
    }

    getStatusCardClass(status) {
        switch (status) {
            case 'SAFE': return 'stats-card-success';
            case 'WARNING': return 'stats-card-warning';
            case 'DRUNK': return 'stats-card-danger';
            case 'FIRED': return 'stats-card-dark';
            default: return 'stats-card-primary';
        }
    }

    async loadTests() {
        try {
            // For demo purposes, we'll create some sample test data
            // In a real app, you'd have an endpoint like /api/drivers/:id/tests
            const tests = this.generateSampleTests();
            
            document.getElementById('totalTests').textContent = tests.length;
            
            const container = document.getElementById('testsContainer');
            if (tests.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-4">
                        <i class="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                        <p class="text-muted">No test history available</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = tests.map(test => `
                <div class="test-item mb-3 p-3 border rounded">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-1">
                                <span class="badge ${this.getTestBadgeClass(test.result)} me-2">
                                    ${test.result}
                                </span>
                                ${test.date}
                            </h6>
                            <small class="text-muted">
                                BAC Level: ${test.bacLevel}% | Time: ${test.time}
                            </small>
                        </div>
                        <div class="text-end">
                            <i class="fas ${this.getTestIcon(test.result)} fa-lg ${this.getTestIconColor(test.result)}"></i>
                        </div>
                    </div>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Error loading tests:', error);
            document.getElementById('testsContainer').innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Failed to load test history
                </div>
            `;
        }
    }

    generateSampleTests() {
        const results = ['PASS', 'PASS', 'WARNING', 'PASS', 'FAIL', 'PASS'];
        const tests = [];
        
        for (let i = 0; i < 6; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            tests.push({
                date: date.toLocaleDateString(),
                time: date.toLocaleTimeString(),
                result: results[i],
                bacLevel: results[i] === 'PASS' ? '0.00' : 
                         results[i] === 'WARNING' ? '0.06' : '0.12'
            });
        }
        
        return tests;
    }

    getTestBadgeClass(result) {
        switch (result) {
            case 'PASS': return 'bg-success';
            case 'WARNING': return 'bg-warning';
            case 'FAIL': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    getTestIcon(result) {
        switch (result) {
            case 'PASS': return 'fa-check-circle';
            case 'WARNING': return 'fa-exclamation-triangle';
            case 'FAIL': return 'fa-times-circle';
            default: return 'fa-question-circle';
        }
    }

    getTestIconColor(result) {
        switch (result) {
            case 'PASS': return 'text-success';
            case 'WARNING': return 'text-warning';
            case 'FAIL': return 'text-danger';
            default: return 'text-secondary';
        }
    }

    async loadVehicleInfo() {
        try {
            const response = await fetch(`/api/vehicles`);
            const vehicles = await response.json();
            
            // Find assigned vehicle (for demo, we'll use the first one)
            const vehicle = vehicles[0];
            
            const container = document.getElementById('vehicleInfo');
            if (!vehicle) {
                container.innerHTML = `
                    <div class="text-center py-4">
                        <i class="fas fa-car fa-3x text-muted mb-3"></i>
                        <p class="text-muted">No vehicle assigned</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = `
                <div class="vehicle-info">
                    <div class="mb-3">
                        <h6 class="text-muted mb-1">Vehicle ID</h6>
                        <p class="mb-0 fw-bold">${vehicle.vehicleId}</p>
                    </div>
                    <div class="mb-3">
                        <h6 class="text-muted mb-1">Model</h6>
                        <p class="mb-0">${vehicle.model}</p>
                    </div>
                    <div class="mb-3">
                        <h6 class="text-muted mb-1">Engine Status</h6>
                        <span class="badge ${vehicle.engineStatus === 'UNLOCKED' ? 'bg-success' : 'bg-danger'}">
                            ${vehicle.engineStatus}
                        </span>
                    </div>
                    ${vehicle.location ? `
                        <div class="mb-3">
                            <h6 class="text-muted mb-1">Location</h6>
                            <p class="mb-0 small">
                                <i class="fas fa-map-marker-alt me-1"></i>
                                ${vehicle.location.latitude}, ${vehicle.location.longitude}
                            </p>
                        </div>
                    ` : ''}
                </div>
            `;
            
        } catch (error) {
            console.error('Error loading vehicle info:', error);
            document.getElementById('vehicleInfo').innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Failed to load vehicle information
                </div>
            `;
        }
    }

    async loadAlerts() {
        try {
            const response = await fetch(`/api/dashboard/alerts`);
            const allAlerts = await response.json();
            
            // Filter alerts for this driver (for demo, show recent alerts)
            const alerts = allAlerts.slice(0, 3);
            
            const container = document.getElementById('alertsContainer');
            if (alerts.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-4">
                        <i class="fas fa-bell-slash fa-3x text-muted mb-3"></i>
                        <p class="text-muted">No recent alerts</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = alerts.map(alert => `
                <div class="alert-item mb-3 p-3 border-start border-${this.getAlertBorderColor(alert.severity)} border-3">
                    <div class="d-flex align-items-start">
                        <i class="fas ${this.getAlertIcon(alert.type)} me-3 mt-1 ${this.getAlertIconColor(alert.severity)}"></i>
                        <div class="flex-grow-1">
                            <h6 class="mb-1">${alert.type.replace('_', ' ')}</h6>
                            <p class="mb-1 small">${alert.message}</p>
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>
                                ${new Date().toLocaleDateString()}
                            </small>
                        </div>
                    </div>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Error loading alerts:', error);
            document.getElementById('alertsContainer').innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Failed to load alerts
                </div>
            `;
        }
    }

    getAlertBorderColor(severity) {
        switch (severity) {
            case 'LOW': return 'info';
            case 'MEDIUM': return 'warning';
            case 'HIGH': return 'danger';
            case 'CRITICAL': return 'danger';
            default: return 'secondary';
        }
    }

    getAlertIcon(type) {
        switch (type) {
            case 'ALCOHOL_DETECTED': return 'fa-wine-bottle';
            case 'ENGINE_LOCKED': return 'fa-lock';
            case 'FINAL_WARNING': return 'fa-exclamation-triangle';
            case 'DRIVER_FIRED': return 'fa-user-times';
            default: return 'fa-bell';
        }
    }

    getAlertIconColor(severity) {
        switch (severity) {
            case 'LOW': return 'text-info';
            case 'MEDIUM': return 'text-warning';
            case 'HIGH': return 'text-danger';
            case 'CRITICAL': return 'text-danger';
            default: return 'text-secondary';
        }
    }

    displayProfile(driver) {
        const container = document.getElementById('profileInfo');
        container.innerHTML = `
            <div class="profile-info">
                <div class="mb-3">
                    <h6 class="text-muted mb-1">Driver ID</h6>
                    <p class="mb-0 fw-bold">${driver.driverId}</p>
                </div>
                <div class="mb-3">
                    <h6 class="text-muted mb-1">Full Name</h6>
                    <p class="mb-0">${driver.name}</p>
                </div>
                <div class="mb-3">
                    <h6 class="text-muted mb-1">Email</h6>
                    <p class="mb-0">${driver.email}</p>
                </div>
                <div class="mb-3">
                    <h6 class="text-muted mb-1">Phone</h6>
                    <p class="mb-0">${driver.phone}</p>
                </div>
                <div class="mb-3">
                    <h6 class="text-muted mb-1">License Number</h6>
                    <p class="mb-0">${driver.licenseNumber}</p>
                </div>
            </div>
        `;
    }

    initializeSocket() {
        this.socket = io();
        
        this.socket.on('driverStatusUpdate', (data) => {
            if (data.driverId === this.driverId) {
                this.loadDriverData();
            }
        });
        
        this.socket.on('newAlert', (alert) => {
            this.loadAlerts();
        });
    }

    showError(message) {
        console.error(message);
        // You could show a toast notification here
    }

    async refreshTests() {
        const button = document.querySelector('[onclick="refreshTests()"]');
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Refreshing...';
        button.disabled = true;
        
        await this.loadTests();
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 1000);
    }
}

// Global functions
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('currentDriverId');
    window.location.href = '/login.html';
}

function refreshTests() {
    window.driverPortal.refreshTests();
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.driverPortal = new DriverPortal();
});