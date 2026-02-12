// Driver Navigation System
class DriverNavigation {
    constructor() {
        this.map = null;
        this.routingControl = null;
        this.currentPosition = null;
        this.destination = null;
        this.watchId = null;
        this.socket = null;
        this.driverId = localStorage.getItem('driverId') || 'DR001';
        this.driverName = localStorage.getItem('driverName') || 'Driver';
        this.currentRoute = null;
        this.currentInstructionIndex = 0;
        
        this.init();
    }
    
    init() {
        console.log('🗺️ Initializing Driver Navigation');
        
        // Update driver name
        document.getElementById('driverName').textContent = this.driverName;
        
        // Initialize map
        this.createMap();
        
        // Start location tracking
        this.startLocationTracking();
        
        // Initialize Socket.IO
        this.initSocket();
        
        // Check for assigned route
        this.checkAssignedRoute();
        
        // Listen for Enter key in search
        document.getElementById('destinationSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchDestination();
            }
        });
    }
    
    createMap() {
        // Initialize map centered on default location
        this.map = L.map('navigationMap').setView([23.0225, 72.5714], 13);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);
        
        console.log('✅ Map created');
    }
    
    startLocationTracking() {
        if (!navigator.geolocation) {
            this.showToast('Geolocation not supported', 'error');
            return;
        }
        
        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        };
        
        // Watch position
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.onLocationUpdate(position),
            (error) => this.onLocationError(error),
            options
        );
        
        console.log('📍 Location tracking started');
    }
    
    onLocationUpdate(position) {
        const { latitude, longitude, speed, heading } = position.coords;
        
        this.currentPosition = {
            lat: latitude,
            lng: longitude,
            speed: speed || 0,
            heading: heading || 0
        };
        
        // Update map center on first location
        if (!this.map.hasLayer(this.currentMarker)) {
            this.map.setView([latitude, longitude], 16);
        }
        
        // Update current position marker
        this.updateCurrentMarker();
        
        // Update speed display
        if (this.currentRoute) {
            const speedKmh = (speed || 0) * 3.6; // m/s to km/h
            document.getElementById('routeSpeed').textContent = speedKmh.toFixed(0) + ' km/h';
        }
        
        // Check if we need to update route instructions
        if (this.currentRoute) {
            this.updateRouteProgress();
        }
    }
    
    updateCurrentMarker() {
        if (!this.currentPosition) return;
        
        // Remove old marker
        if (this.currentMarker) {
            this.map.removeLayer(this.currentMarker);
        }
        
        // Create custom icon for current position
        const icon = L.divIcon({
            className: 'current-position-marker',
            html: `<div style="background: #4285F4; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
        
        this.currentMarker = L.marker(
            [this.currentPosition.lat, this.currentPosition.lng],
            { icon: icon }
        ).addTo(this.map);
    }
    
    onLocationError(error) {
        console.error('Location error:', error.message);
    }
    
    initSocket() {
        if (typeof io !== 'undefined') {
            this.socket = io();
            
            this.socket.on('connect', () => {
                console.log('📡 Connected to server');
                this.socket.emit('join-driver-room', this.driverId);
            });
            
            // Listen for route assignments from admin
            this.socket.on('route-assigned', (data) => {
                console.log('📍 Route assigned:', data);
                this.handleRouteAssignment(data);
            });
        }
    }
    
    async searchDestination() {
        const query = document.getElementById('destinationSearch').value.trim();
        
        if (!query) {
            this.showToast('Please enter a destination', 'warning');
            return;
        }
        
        this.showToast('Searching...', 'info');
        
        try {
            // Use Nominatim for geocoding
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
            );
            const results = await response.json();
            
            if (results.length === 0) {
                this.showToast('No results found', 'warning');
                return;
            }
            
            // Display results
            this.displaySearchResults(results);
            
        } catch (error) {
            console.error('Search error:', error);
            this.showToast('Search failed', 'error');
        }
    }
    
    displaySearchResults(results) {
        const container = document.getElementById('searchResults');
        
        container.innerHTML = '<div class="list-group mt-2">' + results.map((result, index) => `
            <a href="#" class="list-group-item list-group-item-action" onclick="navigation.selectDestination(${index}); return false;">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${result.display_name.split(',')[0]}</h6>
                    <small><i class="fas fa-arrow-right"></i></small>
                </div>
                <small class="text-muted">${result.display_name}</small>
            </a>
        `).join('') + '</div>';
        
        // Store results for selection
        this.searchResults = results;
    }
    
    selectDestination(index) {
        const result = this.searchResults[index];
        
        this.destination = {
            lat: parseFloat(result.lat),
            lng: parseFloat(result.lon),
            name: result.display_name.split(',')[0],
            address: result.display_name
        };
        
        // Clear search results
        document.getElementById('searchResults').innerHTML = '';
        document.getElementById('destinationSearch').value = '';
        
        // Create route
        this.createRoute();
    }
    
    createRoute() {
        if (!this.currentPosition || !this.destination) {
            this.showToast('Waiting for location...', 'info');
            return;
        }
        
        console.log('🗺️ Creating route to:', this.destination.name);
        
        // Hide destination input, show route info
        document.getElementById('destinationInput').style.display = 'none';
        document.getElementById('routeInfo').style.display = 'block';
        document.getElementById('currentInstruction').style.display = 'block';
        
        // Update destination info
        document.getElementById('destinationName').textContent = this.destination.name;
        document.getElementById('destinationAddress').textContent = this.destination.address;
        
        // Remove existing routing control
        if (this.routingControl) {
            this.map.removeControl(this.routingControl);
        }
        
        // Create routing control
        this.routingControl = L.Routing.control({
            waypoints: [
                L.latLng(this.currentPosition.lat, this.currentPosition.lng),
                L.latLng(this.destination.lat, this.destination.lng)
            ],
            routeWhileDragging: false,
            addWaypoints: false,
            draggableWaypoints: false,
            fitSelectedRoutes: true,
            showAlternatives: false,
            lineOptions: {
                styles: [{ color: '#FF6B35', weight: 6, opacity: 0.8 }]
            },
            createMarker: (i, waypoint, n) => {
                if (i === 0) {
                    // Start marker (current position)
                    return null; // We already have our custom marker
                } else {
                    // End marker (destination)
                    return L.marker(waypoint.latLng, {
                        icon: L.divIcon({
                            className: 'destination-marker',
                            html: '<div style="background: #27AE60; color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">🏁</div>',
                            iconSize: [40, 40],
                            iconAnchor: [20, 20]
                        })
                    });
                }
            }
        }).addTo(this.map);
        
        // Listen for route found
        this.routingControl.on('routesfound', (e) => {
            this.onRouteFound(e.routes[0]);
        });
        
        this.showToast('Route calculated!', 'success');
    }
    
    onRouteFound(route) {
        console.log('✅ Route found:', route);
        
        this.currentRoute = route;
        this.currentInstructionIndex = 0;
        
        // Update route info
        const distanceKm = (route.summary.totalDistance / 1000).toFixed(1);
        const durationMin = Math.round(route.summary.totalTime / 60);
        
        document.getElementById('routeDistance').textContent = distanceKm + ' km';
        document.getElementById('routeDuration').textContent = durationMin + ' min';
        
        // Show first instruction
        this.updateCurrentInstruction();
    }
    
    updateRouteProgress() {
        if (!this.currentRoute || !this.currentPosition) return;
        
        const instructions = this.currentRoute.instructions;
        
        // Find closest instruction
        let closestIndex = 0;
        let minDistance = Infinity;
        
        for (let i = 0; i < instructions.length; i++) {
            const instruction = instructions[i];
            const distance = this.calculateDistance(
                this.currentPosition.lat,
                this.currentPosition.lng,
                instruction.latLng.lat,
                instruction.latLng.lng
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = i;
            }
        }
        
        // Update if we've moved to next instruction
        if (closestIndex !== this.currentInstructionIndex) {
            this.currentInstructionIndex = closestIndex;
            this.updateCurrentInstruction();
        }
    }
    
    updateCurrentInstruction() {
        if (!this.currentRoute) return;
        
        const instruction = this.currentRoute.instructions[this.currentInstructionIndex];
        
        if (!instruction) return;
        
        // Update instruction text
        document.getElementById('instructionText').textContent = instruction.text;
        
        // Update distance
        const distanceM = instruction.distance.toFixed(0);
        document.getElementById('instructionDistance').textContent = distanceM + ' m';
        
        // Update icon based on instruction type
        const icon = this.getInstructionIcon(instruction.type);
        document.getElementById('instructionIcon').className = `fas ${icon} fa-2x me-3`;
    }
    
    getInstructionIcon(type) {
        const icons = {
            'Head': 'fa-arrow-up',
            'Continue': 'fa-arrow-up',
            'SlightRight': 'fa-arrow-right',
            'Right': 'fa-arrow-right',
            'SharpRight': 'fa-arrow-right',
            'TurnAround': 'fa-undo',
            'SharpLeft': 'fa-arrow-left',
            'Left': 'fa-arrow-left',
            'SlightLeft': 'fa-arrow-left',
            'WaypointReached': 'fa-flag-checkered',
            'Roundabout': 'fa-circle-notch',
            'DestinationReached': 'fa-flag-checkered'
        };
        
        return icons[type] || 'fa-arrow-up';
    }
    
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // Earth radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return R * c;
    }
    
    async checkAssignedRoute() {
        try {
            const response = await fetch(`/api/routes/assigned/${this.driverId}`);
            const data = await response.json();
            
            if (data.route) {
                this.handleRouteAssignment(data.route);
            } else {
                this.showToast('No assigned route', 'info');
            }
        } catch (error) {
            console.error('Error checking assigned route:', error);
        }
    }
    
    handleRouteAssignment(routeData) {
        this.destination = {
            lat: routeData.destination.latitude,
            lng: routeData.destination.longitude,
            name: routeData.destination.name || 'Assigned Destination',
            address: routeData.destination.address || ''
        };
        
        this.showToast('Route assigned by admin!', 'success');
        this.createRoute();
    }
    
    cancelRoute() {
        if (confirm('Cancel navigation?')) {
            // Remove routing control
            if (this.routingControl) {
                this.map.removeControl(this.routingControl);
                this.routingControl = null;
            }
            
            this.currentRoute = null;
            this.destination = null;
            
            // Show destination input, hide route info
            document.getElementById('destinationInput').style.display = 'block';
            document.getElementById('routeInfo').style.display = 'none';
            document.getElementById('currentInstruction').style.display = 'none';
            
            this.showToast('Navigation cancelled', 'info');
        }
    }
    
    recenterMap() {
        if (this.currentPosition) {
            this.map.setView([this.currentPosition.lat, this.currentPosition.lng], 16);
            this.showToast('Map recentered', 'info');
        }
    }
    
    goBack() {
        window.location.href = '/modern-driver-portal.html';
    }
    
    useCurrentLocation() {
        this.showToast('Current location is your starting point', 'info');
    }
    
    showToast(message, type = 'info') {
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.style.cssText = 'position: fixed; top: 80px; right: 20px; z-index: 9999;';
            document.body.appendChild(toastContainer);
        }
        
        const toastId = 'toast-' + Date.now();
        const bgColor = type === 'success' ? '#27AE60' : 
                       type === 'warning' ? '#F39C12' : 
                       type === 'error' ? '#E74C3C' : '#FF6B35';
        
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.innerHTML = `
            <div style="background: ${bgColor}; color: white; padding: 1rem 1.5rem; border-radius: 8px; margin-bottom: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); min-width: 250px;">
                ${message}
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            const toastElement = document.getElementById(toastId);
            if (toastElement) toastElement.remove();
        }, 3000);
    }
}

// Initialize navigation
let navigation;
document.addEventListener('DOMContentLoaded', () => {
    navigation = new DriverNavigation();
});
