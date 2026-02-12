// Driver Live Location Tracking
class DriverLiveTracking {
    constructor() {
        this.map = null;
        this.marker = null;
        this.watchId = null;
        this.socket = null;
        this.isTracking = false;
        this.updateCount = 0;
        this.driverId = localStorage.getItem('driverId') || 'DR001';
        this.driverName = localStorage.getItem('driverName') || 'Driver';
        this.updateInterval = 10000; // 10 seconds default
        
        this.init();
    }
    
    init() {
        console.log('Initializing driver live tracking...');
        
        // Initialize Socket.IO
        this.initSocket();
        
        // Initialize map
        this.initMap();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Display driver info
        document.getElementById('driverId').textContent = this.driverId;
        
        // Check if geolocation is supported
        if (!navigator.geolocation) {
            this.showAlert('Geolocation is not supported by your browser', 'danger');
        }
    }
    
    initSocket() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
        });
    }
    
    initMap() {
        // Initialize map centered on default location
        this.map = L.map('myMap').setView([23.0225, 72.5714], 13);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);
        
        console.log('Map initialized');
    }
    
    setupEventListeners() {
        // Start tracking button
        document.getElementById('startTrackingBtn').addEventListener('click', () => {
            this.startTracking();
        });
        
        // Stop tracking button
        document.getElementById('stopTrackingBtn').addEventListener('click', () => {
            this.stopTracking();
        });
        
        // Update interval change
        document.getElementById('updateInterval').addEventListener('change', (e) => {
            this.updateInterval = parseInt(e.target.value);
            console.log('Update interval changed to:', this.updateInterval);
            
            // Restart tracking if active
            if (this.isTracking) {
                this.stopTracking();
                setTimeout(() => this.startTracking(), 500);
            }
        });
    }
    
    startTracking() {
        console.log('Starting location tracking...');
        
        // Show permission alert
        document.getElementById('permissionAlert').style.display = 'block';
        
        const options = {
            enableHighAccuracy: document.getElementById('highAccuracy').checked,
            timeout: 10000,
            maximumAge: 0
        };
        
        // Start watching position
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.onLocationSuccess(position),
            (error) => this.onLocationError(error),
            options
        );
        
        // Update UI
        this.isTracking = true;
        document.getElementById('startTrackingBtn').classList.add('d-none');
        document.getElementById('stopTrackingBtn').classList.remove('d-none');
        document.getElementById('trackingStatus').innerHTML = '<span class="pulse-dot"></span>Active';
        document.getElementById('trackingStatus').classList.remove('status-inactive');
        document.getElementById('trackingStatus').classList.add('status-active');
        document.getElementById('permissionAlert').style.display = 'none';
        
        this.showToast('Location tracking started', 'success');
    }
    
    stopTracking() {
        console.log('Stopping location tracking...');
        
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
        
        // Update UI
        this.isTracking = false;
        document.getElementById('startTrackingBtn').classList.remove('d-none');
        document.getElementById('stopTrackingBtn').classList.add('d-none');
        document.getElementById('trackingStatus').innerHTML = '<i class="fas fa-circle me-1"></i>Inactive';
        document.getElementById('trackingStatus').classList.remove('status-active');
        document.getElementById('trackingStatus').classList.add('status-inactive');
        
        this.showToast('Location tracking stopped', 'info');
    }
    
    onLocationSuccess(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        
        console.log('Location update:', { latitude, longitude, accuracy });
        
        // Update map
        this.updateMap(latitude, longitude);
        
        // Update display
        this.updateDisplay(position);
        
        // Send to server
        this.sendLocationToServer(position);
        
        // Increment update count
        this.updateCount++;
        document.getElementById('updateCount').textContent = this.updateCount;
    }
    
    onLocationError(error) {
        console.error('Location error:', error);
        
        let message = 'Unable to get location';
        switch(error.code) {
            case error.PERMISSION_DENIED:
                message = 'Location permission denied. Please enable location access.';
                break;
            case error.POSITION_UNAVAILABLE:
                message = 'Location information unavailable.';
                break;
            case error.TIMEOUT:
                message = 'Location request timed out.';
                break;
        }
        
        this.showAlert(message, 'danger');
        this.stopTracking();
    }
    
    updateMap(latitude, longitude) {
        // Center map on new location
        this.map.setView([latitude, longitude], 15);
        
        // Create or update marker
        if (this.marker) {
            this.marker.setLatLng([latitude, longitude]);
        } else {
            // Create custom icon
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `
                    <div style="
                        background: #27AE60;
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        border: 4px solid white;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        font-weight: bold;
                        position: relative;
                    ">
                        <i class="fas fa-user" style="font-size: 16px;"></i>
                        <div style="
                            position: absolute;
                            top: -5px;
                            right: -5px;
                            width: 12px;
                            height: 12px;
                            background: #FF6B35;
                            border: 2px solid white;
                            border-radius: 50%;
                            animation: pulse 2s infinite;
                        "></div>
                    </div>
                `,
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });
            
            this.marker = L.marker([latitude, longitude], { icon })
                .addTo(this.map)
                .bindPopup(`
                    <div style="color: #333;">
                        <strong>${this.driverName}</strong><br>
                        <small>${this.driverId}</small><br>
                        <small>Live Location</small>
                    </div>
                `);
        }
    }
    
    updateDisplay(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        
        document.getElementById('latitude').textContent = latitude.toFixed(6);
        document.getElementById('longitude').textContent = longitude.toFixed(6);
        document.getElementById('accuracy').textContent = accuracy ? `±${Math.round(accuracy)}m` : 'N/A';
        document.getElementById('speed').textContent = speed ? `${(speed * 3.6).toFixed(1)} km/h` : '0 km/h';
        document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
    }
    
    async sendLocationToServer(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        
        const locationData = {
            driverId: this.driverId,
            driverName: this.driverName,
            latitude,
            longitude,
            accuracy,
            speed: speed || 0,
            heading: heading || 0,
            timestamp: new Date().toISOString()
        };
        
        try {
            // Send via Socket.IO for real-time updates
            if (this.socket && this.socket.connected) {
                this.socket.emit('driver-location-update', locationData);
                console.log('Location sent via Socket.IO');
            }
            
            // Also send via HTTP API
            const response = await fetch('/api/gps/update-location', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(locationData)
            });
            
            if (response.ok) {
                console.log('Location saved to database');
            }
        } catch (error) {
            console.error('Error sending location:', error);
        }
    }
    
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
            ${message}
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
    
    showAlert(message, type) {
        const alert = document.getElementById('permissionAlert');
        alert.className = `alert alert-${type} mt-3`;
        alert.innerHTML = `<i class="fas fa-exclamation-triangle me-2"></i>${message}`;
        alert.style.display = 'block';
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.driverTracking = new DriverLiveTracking();
});
