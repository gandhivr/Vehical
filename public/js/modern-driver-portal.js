// Modern Driver Portal JavaScript
class ModernDriverPortal {
    constructor() {
        this.driverData = {
            name: 'John Smith',
            id: 'DR001',
            status: 'ACTIVE',
            vehicle: 'TRK-001',
            route: 'Route A-12',
            shiftTime: '6h 30m',
            onTrip: false
        };
        this.init();
    }

    init() {
        this.updateCurrentTime();
        this.loadDriverInfo();
        this.setupEventListeners();
        this.updateVehicleStatus();
        this.loadRecentActivity();
        this.updatePerformanceMetrics();
        
        // Update time every second
        setInterval(() => this.updateCurrentTime(), 1000);
        
        // Update vehicle status every 30 seconds
        setInterval(() => this.updateVehicleStatus(), 30000);
    }

    setupEventListeners() {
        // Start/End Trip button
        const startTripBtn = document.getElementById('startTripBtn');
        if (startTripBtn) {
            startTripBtn.addEventListener('click', this.toggleTrip.bind(this));
        }

        // Alcohol test button
        const alcoholTestBtn = document.getElementById('alcoholTestBtn');
        if (alcoholTestBtn) {
            alcoholTestBtn.addEventListener('click', this.takeAlcoholTest.bind(this));
        }

        // Emergency button
        const emergencyBtn = document.getElementById('emergencyBtn');
        if (emergencyBtn) {
            emergencyBtn.addEventListener('click', this.reportEmergency.bind(this));
        }

        // Navigation button
        const navBtn = document.getElementById('navigationBtn');
        if (navBtn) {
            navBtn.addEventListener('click', this.openNavigation.bind(this));
        }

        // Logout button
        const logoutBtn = document.getElementById('driverLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', this.logout);
        }
    }

    updateCurrentTime() {
        const now = new Date();
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = now.toLocaleString();
        }
    }

    loadDriverInfo() {
        // Load driver information from localStorage or use defaults
        const username = localStorage.getItem('username') || this.driverData.name;
        this.driverData.name = username;
        
        // Update UI elements
        const driverNameElements = document.querySelectorAll('#driverName, #driverNameDisplay');
        driverNameElements.forEach(element => {
            if (element) element.textContent = username;
        });
    }

    toggleTrip() {
        const btn = event.target.closest('button');
        if (!btn) return;

        if (!this.driverData.onTrip) {
            this.startTrip(btn);
        } else {
            this.endTrip(btn);
        }
    }

    startTrip(btn) {
        // Check if alcohol test is required
        const lastTest = localStorage.getItem('lastAlcoholTest');
        const now = Date.now();
        const testRequired = !lastTest || (now - parseInt(lastTest)) > 8 * 60 * 60 * 1000; // 8 hours

        if (testRequired) {
            this.showToast('Alcohol test required before starting trip', 'warning');
            return;
        }

        this.driverData.onTrip = true;
        btn.innerHTML = '<i class="fas fa-stop me-2"></i>End Trip';
        btn.classList.remove('btn-primary-modern');
        btn.classList.add('btn-outline-modern');
        
        this.showToast('Trip started successfully! Drive safely!', 'success');
        this.updateTripProgress(0);
        this.simulateTripProgress();
    }

    endTrip(btn) {
        if (confirm('Are you sure you want to end the current trip?')) {
            this.driverData.onTrip = false;
            btn.innerHTML = '<i class="fas fa-play me-2"></i>Begin Journey';
            btn.classList.remove('btn-outline-modern');
            btn.classList.add('btn-primary-modern');
            
            this.showToast('Trip completed successfully!', 'success');
            this.updateTripProgress(100);
            this.addActivityItem('Trip Completed', 'Just now', 'fa-flag-checkered', 'success');
        }
    }

    simulateTripProgress() {
        if (!this.driverData.onTrip) return;

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
            }
            this.updateTripProgress(progress);
        }, 30000); // Update every 30 seconds
    }

    updateTripProgress(percentage) {
        const progressBar = document.querySelector('.progress-bar');
        const progressText = document.querySelector('small');
        
        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }
        
        if (progressText && progressText.textContent.includes('Trip Progress')) {
            progressText.textContent = `Trip Progress: ${Math.round(percentage)}% Complete`;
        }
    }

    async takeAlcoholTest() {
        const btn = event.target.closest('button');
        if (!btn) return;

        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Testing...';
        btn.disabled = true;

        this.showToast('Initiating alcohol test...', 'info');
        
        try {
            // Simulate test process
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            const testResult = Math.random() > 0.05; // 95% pass rate
            const testLevel = Math.random() * 0.1; // Random level 0-0.1
            
            if (testResult && testLevel < 0.08) {
                localStorage.setItem('lastAlcoholTest', Date.now().toString());
                this.showToast(`Alcohol test PASSED (${testLevel.toFixed(3)}). You are cleared to drive.`, 'success');
                this.addActivityItem('Alcohol Test Passed', 'Just now', 'fa-check-circle', 'success');
            } else {
                this.showToast(`Alcohol test FAILED (${testLevel.toFixed(3)}). Please contact supervisor.`, 'error');
                this.addActivityItem('Alcohol Test Failed', 'Just now', 'fa-times-circle', 'danger');
            }
        } catch (error) {
            this.showToast('Test failed due to technical error', 'error');
        } finally {
            btn.innerHTML = originalHTML;
            btn.disabled = false;
        }
    }

    reportEmergency() {
        if (confirm('Are you sure you want to report an emergency? This will alert dispatch immediately.')) {
            this.showToast('🚨 EMERGENCY REPORTED! Dispatch has been notified and help is on the way.', 'error');
            this.addActivityItem('Emergency Reported', 'Just now', 'fa-exclamation-triangle', 'danger');
            
            // In real implementation, this would send emergency alert to backend
            setTimeout(() => {
                this.showToast('Emergency services contacted. Stay safe!', 'info');
            }, 3000);
        }
    }

    openNavigation() {
        this.showToast('Opening GPS navigation system...', 'info');
        this.addActivityItem('Navigation Opened', 'Just now', 'fa-map-marked-alt', 'info');
        
        // In real implementation, this would open GPS navigation
        setTimeout(() => {
            this.showToast('Navigation system ready. Follow the route guidance.', 'success');
        }, 2000);
    }

    updateVehicleStatus() {
        // Simulate vehicle status updates
        const statuses = {
            fuel: Math.floor(Math.random() * 30) + 70, // 70-100%
            engine: Math.floor(Math.random() * 20) + 80, // 80-100%
            tire: Math.floor(Math.random() * 40) + 60 // 60-100%
        };

        const fuelBar = document.querySelector('.progress-bar.bg-success');
        const engineBar = document.querySelectorAll('.progress-bar.bg-success')[1];
        const tireBar = document.querySelector('.progress-bar.bg-warning');

        if (fuelBar) {
            fuelBar.style.width = statuses.fuel + '%';
            fuelBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = statuses.fuel + '%';
        }

        if (engineBar) {
            engineBar.style.width = statuses.engine + '%';
            engineBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = 
                statuses.engine > 90 ? 'Excellent' : statuses.engine > 80 ? 'Good' : 'Check';
        }

        if (tireBar) {
            tireBar.style.width = statuses.tire + '%';
            tireBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = 
                statuses.tire > 80 ? 'Good' : statuses.tire > 70 ? 'Check' : 'Low';
        }
    }

    loadRecentActivity() {
        const activities = [
            { title: 'Alcohol Test Passed', time: 'Today, 8:30 AM', icon: 'fa-check-circle', type: 'success' },
            { title: 'Vehicle Inspection Complete', time: 'Today, 8:00 AM', icon: 'fa-truck', type: 'primary' },
            { title: 'Delivery Completed', time: 'Yesterday, 4:45 PM', icon: 'fa-map-marker-alt', type: 'info' },
            { title: 'Route Optimization Applied', time: 'Yesterday, 2:30 PM', icon: 'fa-route', type: 'warning' }
        ];

        const activityContainer = document.querySelector('.activity-timeline');
        if (activityContainer) {
            activityContainer.innerHTML = activities.map(activity => `
                <div class="activity-item mb-3">
                    <div class="d-flex">
                        <div class="activity-icon me-3">
                            <i class="fas ${activity.icon} text-${activity.type}"></i>
                        </div>
                        <div>
                            <h6 class="mb-1">${activity.title}</h6>
                            <small class="text-muted">${activity.time}</small>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    addActivityItem(title, time, icon, type) {
        const activityContainer = document.querySelector('.activity-timeline');
        if (activityContainer) {
            const newActivity = document.createElement('div');
            newActivity.className = 'activity-item mb-3';
            newActivity.innerHTML = `
                <div class="d-flex">
                    <div class="activity-icon me-3">
                        <i class="fas ${icon} text-${type}"></i>
                    </div>
                    <div>
                        <h6 class="mb-1">${title}</h6>
                        <small class="text-muted">${time}</small>
                    </div>
                </div>
            `;
            activityContainer.insertBefore(newActivity, activityContainer.firstChild);
            
            // Keep only last 5 activities
            const activities = activityContainer.querySelectorAll('.activity-item');
            if (activities.length > 5) {
                activities[activities.length - 1].remove();
            }
        }
    }

    updatePerformanceMetrics() {
        // Simulate performance metrics updates
        const metrics = {
            safety: Math.floor(Math.random() * 10) + 90, // 90-100%
            onTime: Math.floor(Math.random() * 15) + 85, // 85-100%
            fuel: Math.floor(Math.random() * 20) + 80 // 80-100%
        };

        const safetyBar = document.querySelector('.performance-metrics .progress-bar.bg-success');
        const onTimeBar = document.querySelector('.performance-metrics .progress-bar.bg-primary');
        const fuelBar = document.querySelector('.performance-metrics .progress-bar.bg-info');

        if (safetyBar) {
            safetyBar.style.width = metrics.safety + '%';
            safetyBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = metrics.safety + '%';
        }

        if (onTimeBar) {
            onTimeBar.style.width = metrics.onTime + '%';
            onTimeBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = metrics.onTime + '%';
        }

        if (fuelBar) {
            fuelBar.style.width = metrics.fuel + '%';
            fuelBar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = metrics.fuel + '%';
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = '/modern-login.html';
        }
    }

    showToast(message, type = 'info') {
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
            document.body.appendChild(toastContainer);
        }
        
        const toastId = 'toast-' + Date.now();
        
        const bgColor = type === 'success' ? '#27AE60' : 
                       type === 'warning' ? '#F39C12' : 
                       type === 'error' ? '#E74C3C' : '#FF6B35';
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'warning' ? 'exclamation-triangle' : 
                    type === 'error' ? 'times-circle' : 'info-circle';
        
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.innerHTML = `
            <div style="background: ${bgColor}; color: white; padding: 1rem 1.5rem; border-radius: 8px; margin-bottom: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); display: flex; align-items: center; min-width: 300px; animation: slideInRight 0.3s ease;">
                <i class="fas fa-${icon} me-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            const toastElement = document.getElementById(toastId);
            if (toastElement) {
                toastElement.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toastElement.remove(), 300);
            }
        }, 4000);
    }
}

// Global functions for onclick handlers
function startTrip() {
    if (window.driverPortal) {
        window.driverPortal.toggleTrip();
    }
}

function endTrip() {
    if (window.driverPortal) {
        window.driverPortal.toggleTrip();
    }
}

function takeAlcoholTest() {
    if (window.driverPortal) {
        window.driverPortal.takeAlcoholTest();
    }
}

function reportEmergency() {
    if (window.driverPortal) {
        window.driverPortal.reportEmergency();
    }
}

function openNavigation() {
    if (window.driverPortal) {
        window.driverPortal.openNavigation();
    }
}

function logout() {
    if (window.driverPortal) {
        window.driverPortal.logout();
    }
}

// Initialize driver portal when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.driverPortal = new ModernDriverPortal();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============================================
// AUTO LOCATION TRACKING
// ============================================

class AutoLocationTracking {
    constructor() {
        this.socket = null;
        this.watchId = null;
        this.isTracking = false;
        this.driverId = localStorage.getItem('driverId') || 'DR001';
        this.driverName = localStorage.getItem('driverName') || 'Driver';
        this.updateInterval = 10000; // 10 seconds
        
        this.init();
    }
    
    init() {
        console.log('🚗 Auto Location Tracking initialized for', this.driverId);
        
        // Initialize Socket.IO
        if (typeof io !== 'undefined') {
            this.socket = io();
            this.socket.on('connect', () => {
                console.log('📡 Connected to server for location tracking');
            });
        }
        
        // Auto-start tracking after 2 seconds
        setTimeout(() => {
            this.startTracking();
        }, 2000);
    }
    
    startTracking() {
        if (!navigator.geolocation) {
            console.log('⚠️ Geolocation not supported');
            return;
        }
        
        console.log('📍 Starting auto location tracking...');
        
        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        };
        
        // Watch position
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.onLocationSuccess(position),
            (error) => this.onLocationError(error),
            options
        );
        
        this.isTracking = true;
    }
    
    onLocationSuccess(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        
        const locationData = {
            driverId: this.driverId,
            driverName: this.driverName,
            latitude: latitude,
            longitude: longitude,
            accuracy: accuracy || 10,
            speed: speed || 0,
            heading: heading || 0,
            timestamp: new Date().toISOString()
        };
        
        // Send via Socket.IO
        if (this.socket && this.socket.connected) {
            this.socket.emit('driver-location-update', locationData);
            console.log('📍 Location sent:', latitude.toFixed(6), longitude.toFixed(6));
        }
        
        // Also send via HTTP API
        this.sendToAPI(locationData);
    }
    
    async sendToAPI(locationData) {
        try {
            await fetch('/api/gps/update-location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(locationData)
            });
        } catch (error) {
            console.error('Error sending location to API:', error);
        }
    }
    
    onLocationError(error) {
        console.log('⚠️ Location error:', error.message);
        // Continue trying - don't stop tracking
    }
}

// Initialize auto tracking when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.autoTracking = new AutoLocationTracking();
    });
} else {
    window.autoTracking = new AutoLocationTracking();
}
