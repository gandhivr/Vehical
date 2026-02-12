// Modern Dashboard JavaScript
class ModernDashboard {
    constructor() {
        this.socket = null;
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        this.initSocket();
        this.updateCurrentTime();
        this.loadDashboardData();
        this.setupEventListeners();
        
        // Update time every second
        setInterval(() => this.updateCurrentTime(), 1000);
        
        // Refresh dashboard every 30 seconds
        setInterval(() => this.loadDashboardData(), 30000);
        
        // Initialize with dashboard section
        this.showSection('dashboard');
    }

    initSocket() {
        if (typeof io !== 'undefined') {
            this.socket = io();
            
            this.socket.on('connect', () => {
                console.log('Connected to server');
                // Join admin room to receive all location updates
                this.socket.emit('join-admin-room');
            });
            
            // Listen for live location updates from drivers
            this.socket.on('live-location-update', (data) => {
                console.log('📍 Live location update:', data.driverId, data.latitude, data.longitude);
                this.updateDriverLocationOnMap(data);
            });
            
            this.socket.on('sensor-update', (data) => {
                this.handleRealtimeUpdate(data);
            });
            
            this.socket.on('real-time-data', (data) => {
                this.updateRealtimeDisplay(data);
            });
        }
    }

    setupEventListeners() {
        // Navigation event listeners
        document.querySelectorAll('.nav-link-modern').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                if (section) {
                    this.showSection(section);
                }
            });
        });

        // Mobile menu toggle
        const mobileToggle = document.getElementById('mobileToggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', this.toggleSidebar);
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', this.refreshDashboard.bind(this));
        }

        // Admin controls toggle
        const toggleAdminBtn = document.getElementById('toggleAdminControls');
        if (toggleAdminBtn) {
            toggleAdminBtn.addEventListener('click', this.toggleAdminControls.bind(this));
        }

        // Admin control buttons
        const adminButtons = {
            'activateDriverBtn': () => this.activateDriver(),
            'fireDriverBtn': () => this.fireDriver(),
            'clearAttemptsBtn': () => this.clearAttempts(),
            'unlockVehicleBtn': () => this.unlockVehicle(),
            'lockVehicleBtn': () => this.lockVehicle(),
            'vehicleStatusBtn': () => this.checkVehicleStatus(),
            'emergencyUnlockBtn': () => this.emergencyUnlock(),
            'fullResetBtn': () => this.fullReset(),
            'simulateTestBtn': () => this.simulateAlcoholTest(),
            'startAlcoholTestBtn': () => this.startAlcoholTest(),
            // Quick action buttons
            'quickActivateDriverBtn': () => this.activateDriver(),
            'quickUnlockVehicleBtn': () => this.unlockVehicle(),
            'quickClearAttemptsBtn': () => this.clearAttempts(),
            'quickFullResetBtn': () => this.fullReset(),
            'quickEmergencyUnlockBtn': () => this.emergencyUnlock()
        };

        Object.entries(adminButtons).forEach(([id, handler]) => {
            const button = document.getElementById(id);
            if (button) {
                button.addEventListener('click', handler);
            }
        });

        // Admin control buttons
        this.setupAdminControls();

        // Clear admin log button
        const clearAdminLogBtn = document.getElementById('clearAdminLogBtn');
        if (clearAdminLogBtn) {
            clearAdminLogBtn.addEventListener('click', () => {
                const logDiv = document.getElementById('adminActionLog');
                if (logDiv) {
                    logDiv.innerHTML = '<div class="text-muted">Admin controls ready. Click any button to perform actions...</div>';
                }
            });
        }

        // Run analytics button
        const runAnalyticsBtn = document.getElementById('runAnalyticsBtn');
        if (runAnalyticsBtn) {
            runAnalyticsBtn.addEventListener('click', () => this.runPythonAnalytics());
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', this.logout);
        }
        
        // Profile button
        const profileBtn = document.getElementById('profileBtn');
        if (profileBtn) {
            profileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showProfile();
            });
        }
        
        // Settings button
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSection('settings');
            });
        }

        // Mobile overlay
        const mobileOverlay = document.getElementById('mobileOverlay');
        if (mobileOverlay) {
            mobileOverlay.addEventListener('click', this.closeSidebar);
        }

        // Event delegation for dynamically created buttons
        this.setupDynamicEventListeners();
    }

    setupDynamicEventListeners() {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;

        // Event delegation for all dynamically created buttons
        mainContent.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            // Handle different button types
            if (target.classList.contains('btn-outline-primary')) {
                this.handleActionButton(target, 'edit');
            } else if (target.classList.contains('btn-outline-danger')) {
                this.handleActionButton(target, 'delete');
            } else if (target.classList.contains('btn-outline-warning')) {
                this.handleActionButton(target, 'maintenance');
            } else if (target.classList.contains('btn-outline-success')) {
                this.handleActionButton(target, 'acknowledge');
            } else if (target.hasAttribute('data-refresh')) {
                this.handleRefreshButton(target);
            } else if (target.hasAttribute('data-load-sample')) {
                this.handleLoadSampleButton(target);
            } else if (target.textContent.includes('Generate')) {
                this.handleGenerateReport(target);
            } else if (target.textContent.includes('Add Driver')) {
                this.handleAddDriver();
            } else if (target.textContent.includes('Add Vehicle')) {
                this.handleAddVehicle();
            } else if (target.textContent.includes('Create Route')) {
                this.handleCreateRoute();
            } else if (target.textContent.includes('Save Changes') || target.textContent.includes('Update Settings')) {
                this.handleSaveSettings(target);
            }
        });
    }

    handleActionButton(button, action) {
        // Find the row this button belongs to
        const row = button.closest('tr');
        if (!row) return;

        const cells = row.querySelectorAll('td');
        const id = cells[0]?.textContent?.trim();
        const name = cells[1]?.textContent?.trim();

        switch(action) {
            case 'edit':
                this.openEditModal(id, name, row);
                break;
            case 'delete':
                if (confirm(`Are you sure you want to delete ${id}: ${name}?`)) {
                    this.showToast(`Deleted ${id}: ${name}`, 'success');
                    row.remove();
                }
                break;
            case 'maintenance':
                this.openMaintenanceModal(id);
                break;
            case 'acknowledge':
                this.showToast(`Alert ${id} acknowledged`, 'success');
                row.style.opacity = '0.5';
                button.disabled = true;
                button.innerHTML = '<i class="fas fa-check"></i>';
                break;
        }
    }

    openEditModal(id, name, row) {
        // Determine what type of item we're editing based on the current section
        const section = this.currentSection;
        
        if (section === 'drivers') {
            this.openDriverEditModal(id, name, row);
        } else if (section === 'vehicles') {
            this.openVehicleEditModal(id, name, row);
        } else if (section === 'routes') {
            this.openRouteEditModal(id, name, row);
        } else {
            this.openGenericEditModal(id, name, row);
        }
    }

    openDriverEditModal(driverId, driverName, row) {
        // Get current driver data from the row
        const cells = row.querySelectorAll('td');
        const currentData = {
            id: driverId,
            name: driverName,
            status: cells[2]?.querySelector('.badge')?.textContent?.trim() || 'Active',
            vehicle: cells[3]?.textContent?.trim() || '',
            trips: cells[4]?.textContent?.trim() || '0',
            rating: cells[5]?.textContent?.trim().split(' ')[0] || '4.0'
        };

        this.createEditModal('Edit Driver', this.getDriverEditForm(currentData), (formData) => {
            this.updateDriverRow(row, formData);
        });
    }

    openVehicleEditModal(vehicleId, vehicleName, row) {
        const cells = row.querySelectorAll('td');
        const currentData = {
            id: vehicleId,
            model: vehicleName,
            driver: cells[2]?.textContent?.trim() || '',
            status: cells[3]?.querySelector('.badge')?.textContent?.trim() || 'Active',
            fuel: cells[4]?.textContent?.trim().replace('%', '') || '100',
            mileage: cells[5]?.textContent?.trim().replace(/[^\d]/g, '') || '0'
        };

        this.createEditModal('Edit Vehicle', this.getVehicleEditForm(currentData), (formData) => {
            this.updateVehicleRow(row, formData);
        });
    }

    openRouteEditModal(routeId, routeName, row) {
        const cells = row.querySelectorAll('td');
        const currentData = {
            id: routeId,
            name: routeName,
            distance: cells[2]?.textContent?.trim() || '',
            duration: cells[3]?.textContent?.trim() || '',
            status: cells[4]?.querySelector('.badge')?.textContent?.trim() || 'Active',
            vehicles: cells[5]?.textContent?.trim() || '0'
        };

        this.createEditModal('Edit Route', this.getRouteEditForm(currentData), (formData) => {
            this.updateRouteRow(row, formData);
        });
    }

    openGenericEditModal(id, name, row) {
        this.showToast(`Opening edit form for ${id}: ${name}`, 'info');
    }

    handleAddDriver() {
        this.createEditModal('Add New Driver', this.getDriverEditForm(), (formData) => {
            this.addNewDriverRow(formData);
        });
    }

    handleAddVehicle() {
        this.createEditModal('Add New Vehicle', this.getVehicleEditForm(), (formData) => {
            this.addNewVehicleRow(formData);
        });
    }

    handleCreateRoute() {
        this.createEditModal('Create New Route', this.getRouteEditForm(), (formData) => {
            this.addNewRouteRow(formData);
        });
    }

    handleRefreshButton(button) {
        const section = button.getAttribute('data-refresh');
        this.showToast(`Refreshing ${section}...`, 'info');
        
        // Add loading state
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-sync-alt fa-spin me-2"></i>Refreshing...';
        button.disabled = true;
        
        setTimeout(() => {
            this.loadSectionData(section);
            button.innerHTML = originalHTML;
            button.disabled = false;
            this.showToast(`${section} refreshed!`, 'success');
        }, 2000);
    }

    handleLoadSampleButton(button) {
        const section = button.getAttribute('data-load-sample');
        this.loadSampleDataForSection(section);
    }

    handleGenerateReport(button) {
        const reportType = button.closest('.card-modern').querySelector('h6').textContent;
        this.showToast(`Generating ${reportType}...`, 'info');
        
        // Add loading state
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating...';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
            this.showToast(`${reportType} generated successfully!`, 'success');
            // In a real app, this would download or display the report
        }, 3000);
    }

    handleAddDriver() {
        this.createEditModal('Add New Driver', this.getDriverEditForm(), (formData) => {
            this.addNewDriverRow(formData);
        });
    }

    handleAddVehicle() {
        this.createEditModal('Add New Vehicle', this.getVehicleEditForm(), (formData) => {
            this.addNewVehicleRow(formData);
        });
    }

    handleCreateRoute() {
        this.createEditModal('Create New Route', this.getRouteEditForm(), (formData) => {
            this.addNewRouteRow(formData);
        });
    }

    // Modal creation and form methods
    createEditModal(title, formHTML, onSave) {
        // Remove existing modal if any
        const existingModal = document.getElementById('editModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Create modal HTML
        const modalHTML = `
            <div class="modal fade" id="editModal" tabindex="-1" style="z-index: 10000;">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content" style="background: var(--secondary-blue); border: 1px solid rgba(255,255,255,0.1);">
                        <div class="modal-header" style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <h5 class="modal-title text-white">
                                <i class="fas fa-edit me-2"></i>${title}
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="editForm">
                                ${formHTML}
                            </form>
                        </div>
                        <div class="modal-footer" style="border-top: 1px solid rgba(255,255,255,0.1);">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn-modern btn-primary-modern" id="saveBtn">
                                <i class="fas fa-save me-2"></i>Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Get modal element and show it
        const modal = document.getElementById('editModal');
        const bootstrapModal = new bootstrap.Modal(modal);
        
        // Add save button event listener
        const saveBtn = modal.querySelector('#saveBtn');
        saveBtn.addEventListener('click', () => {
            const form = modal.querySelector('#editForm');
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Validate form
            if (this.validateForm(data)) {
                onSave(data);
                bootstrapModal.hide();
                this.showToast('Changes saved successfully!', 'success');
            } else {
                this.showToast('Please fill in all required fields', 'error');
            }
        });

        // Clean up modal when hidden
        modal.addEventListener('hidden.bs.modal', () => {
            modal.remove();
        });

        bootstrapModal.show();
    }

    getDriverEditForm(data = {}) {
        return `
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Driver ID</label>
                        <input type="text" class="form-control" name="id" value="${data.id || ''}" ${data.id ? 'readonly' : ''} required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Full Name</label>
                        <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Status</label>
                        <select class="form-select" name="status" required>
                            <option value="Active" ${data.status === 'Active' ? 'selected' : ''}>Active</option>
                            <option value="On Trip" ${data.status === 'On Trip' ? 'selected' : ''}>On Trip</option>
                            <option value="Off Duty" ${data.status === 'Off Duty' ? 'selected' : ''}>Off Duty</option>
                            <option value="Maintenance" ${data.status === 'Maintenance' ? 'selected' : ''}>Maintenance</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Assigned Vehicle</label>
                        <select class="form-select" name="vehicle" required>
                            <option value="">Select Vehicle</option>
                            <option value="TRK-001" ${data.vehicle === 'TRK-001' ? 'selected' : ''}>TRK-001 - Volvo FH16</option>
                            <option value="TRK-002" ${data.vehicle === 'TRK-002' ? 'selected' : ''}>TRK-002 - Mercedes Actros</option>
                            <option value="TRK-003" ${data.vehicle === 'TRK-003' ? 'selected' : ''}>TRK-003 - Scania R500</option>
                            <option value="TRK-004" ${data.vehicle === 'TRK-004' ? 'selected' : ''}>TRK-004 - MAN TGX</option>
                            <option value="TRK-005" ${data.vehicle === 'TRK-005' ? 'selected' : ''}>TRK-005 - DAF XF</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Total Trips</label>
                        <input type="number" class="form-control" name="trips" value="${data.trips || '0'}" min="0">
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Rating</label>
                        <select class="form-select" name="rating">
                            <option value="5.0" ${data.rating === '5.0' ? 'selected' : ''}>5.0 - Excellent</option>
                            <option value="4.9" ${data.rating === '4.9' ? 'selected' : ''}>4.9 - Excellent</option>
                            <option value="4.8" ${data.rating === '4.8' ? 'selected' : ''}>4.8 - Very Good</option>
                            <option value="4.7" ${data.rating === '4.7' ? 'selected' : ''}>4.7 - Very Good</option>
                            <option value="4.6" ${data.rating === '4.6' ? 'selected' : ''}>4.6 - Good</option>
                            <option value="4.5" ${data.rating === '4.5' ? 'selected' : ''}>4.5 - Good</option>
                            <option value="4.0" ${data.rating === '4.0' ? 'selected' : ''}>4.0 - Average</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-12">
                    <div class="mb-3">
                        <label class="form-label text-white">Notes</label>
                        <textarea class="form-control" name="notes" rows="3" placeholder="Additional notes about the driver...">${data.notes || ''}</textarea>
                    </div>
                </div>
            </div>
        `;
    }

    getVehicleEditForm(data = {}) {
        return `
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Vehicle ID</label>
                        <input type="text" class="form-control" name="id" value="${data.id || ''}" ${data.id ? 'readonly' : ''} required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Model</label>
                        <select class="form-select" name="model" required>
                            <option value="">Select Model</option>
                            <option value="Volvo FH16" ${data.model === 'Volvo FH16' ? 'selected' : ''}>Volvo FH16</option>
                            <option value="Mercedes Actros" ${data.model === 'Mercedes Actros' ? 'selected' : ''}>Mercedes Actros</option>
                            <option value="Scania R500" ${data.model === 'Scania R500' ? 'selected' : ''}>Scania R500</option>
                            <option value="MAN TGX" ${data.model === 'MAN TGX' ? 'selected' : ''}>MAN TGX</option>
                            <option value="DAF XF" ${data.model === 'DAF XF' ? 'selected' : ''}>DAF XF</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Assigned Driver</label>
                        <select class="form-select" name="driver" required>
                            <option value="">Select Driver</option>
                            <option value="John Smith" ${data.driver === 'John Smith' ? 'selected' : ''}>John Smith</option>
                            <option value="Sarah Johnson" ${data.driver === 'Sarah Johnson' ? 'selected' : ''}>Sarah Johnson</option>
                            <option value="Mike Wilson" ${data.driver === 'Mike Wilson' ? 'selected' : ''}>Mike Wilson</option>
                            <option value="Lisa Brown" ${data.driver === 'Lisa Brown' ? 'selected' : ''}>Lisa Brown</option>
                            <option value="David Garcia" ${data.driver === 'David Garcia' ? 'selected' : ''}>David Garcia</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Status</label>
                        <select class="form-select" name="status" required>
                            <option value="En Route" ${data.status === 'En Route' ? 'selected' : ''}>En Route</option>
                            <option value="Loading" ${data.status === 'Loading' ? 'selected' : ''}>Loading</option>
                            <option value="Parked" ${data.status === 'Parked' ? 'selected' : ''}>Parked</option>
                            <option value="Delivered" ${data.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="Maintenance" ${data.status === 'Maintenance' ? 'selected' : ''}>Maintenance</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Fuel Level (%)</label>
                        <input type="number" class="form-control" name="fuel" value="${data.fuel || '100'}" min="0" max="100" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Mileage (km)</label>
                        <input type="number" class="form-control" name="mileage" value="${data.mileage || '0'}" min="0" required>
                    </div>
                </div>
            </div>
        `;
    }

    getRouteEditForm(data = {}) {
        return `
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Route ID</label>
                        <input type="text" class="form-control" name="id" value="${data.id || ''}" ${data.id ? 'readonly' : ''} required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Route Name</label>
                        <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Distance</label>
                        <input type="text" class="form-control" name="distance" value="${data.distance || ''}" placeholder="e.g., 45 km" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Duration</label>
                        <input type="text" class="form-control" name="duration" value="${data.duration || ''}" placeholder="e.g., 1h 15m" required>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Status</label>
                        <select class="form-select" name="status" required>
                            <option value="Active" ${data.status === 'Active' ? 'selected' : ''}>Active</option>
                            <option value="Scheduled" ${data.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
                            <option value="Maintenance" ${data.status === 'Maintenance' ? 'selected' : ''}>Maintenance</option>
                            <option value="Inactive" ${data.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label text-white">Active Vehicles</label>
                        <input type="number" class="form-control" name="vehicles" value="${data.vehicles || '0'}" min="0" max="10">
                    </div>
                </div>
            </div>
        `;
    }

    validateForm(data) {
        // Basic validation - check if required fields are filled
        const requiredFields = ['id', 'name'];
        return requiredFields.every(field => data[field] && data[field].trim() !== '');
    }

    // Row update methods
    updateDriverRow(row, data) {
        const cells = row.querySelectorAll('td');
        cells[0].innerHTML = `<strong>${data.id}</strong>`;
        cells[1].textContent = data.name;
        cells[2].innerHTML = `<span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span>`;
        cells[3].textContent = data.vehicle;
        cells[4].textContent = data.trips;
        cells[5].innerHTML = `
            <div class="d-flex align-items-center">
                <span class="me-2">${data.rating}</span>
                <div class="stars">
                    ${'★'.repeat(Math.floor(data.rating))}${'☆'.repeat(5-Math.floor(data.rating))}
                </div>
            </div>
        `;
    }

    updateVehicleRow(row, data) {
        const cells = row.querySelectorAll('td');
        cells[0].innerHTML = `<strong>${data.id}</strong>`;
        cells[1].textContent = data.model;
        cells[2].textContent = data.driver;
        cells[3].innerHTML = `<span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span>`;
        cells[4].innerHTML = `
            <div class="d-flex align-items-center">
                <div class="progress me-2" style="width: 60px; height: 8px;">
                    <div class="progress-bar ${data.fuel > 70 ? 'bg-success' : data.fuel > 30 ? 'bg-warning' : 'bg-danger'}" 
                         style="width: ${data.fuel}%"></div>
                </div>
                <span>${data.fuel}%</span>
            </div>
        `;
        cells[5].textContent = `${parseInt(data.mileage).toLocaleString()} km`;
    }

    updateRouteRow(row, data) {
        const cells = row.querySelectorAll('td');
        cells[0].innerHTML = `<strong>${data.id}</strong>`;
        cells[1].textContent = data.name;
        cells[2].textContent = data.distance;
        cells[3].textContent = data.duration;
        cells[4].innerHTML = `<span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span>`;
        cells[5].textContent = data.vehicles;
    }

    // Add new row methods
    addNewDriverRow(data) {
        const tbody = document.querySelector('#driversContent tbody');
        if (!tbody) return;

        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td><strong>${data.id}</strong></td>
            <td>${data.name}</td>
            <td><span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span></td>
            <td>${data.vehicle}</td>
            <td>${data.trips}</td>
            <td>
                <div class="d-flex align-items-center">
                    <span class="me-2">${data.rating}</span>
                    <div class="stars">
                        ${'★'.repeat(Math.floor(data.rating))}${'☆'.repeat(5-Math.floor(data.rating))}
                    </div>
                </div>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(newRow);
        
        // Scroll to the new row
        newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Highlight the new row briefly
        newRow.style.backgroundColor = 'rgba(255, 107, 53, 0.2)';
        setTimeout(() => {
            newRow.style.backgroundColor = '';
        }, 2000);
    }

    addNewVehicleRow(data) {
        const tbody = document.querySelector('#vehiclesContent tbody');
        if (!tbody) return;

        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td><strong>${data.id}</strong></td>
            <td>${data.model}</td>
            <td>${data.driver}</td>
            <td><span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span></td>
            <td>
                <div class="d-flex align-items-center">
                    <div class="progress me-2" style="width: 60px; height: 8px;">
                        <div class="progress-bar ${data.fuel > 70 ? 'bg-success' : data.fuel > 30 ? 'bg-warning' : 'bg-danger'}" 
                             style="width: ${data.fuel}%"></div>
                    </div>
                    <span>${data.fuel}%</span>
                </div>
            </td>
            <td>${parseInt(data.mileage).toLocaleString()} km</td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning">
                    <i class="fas fa-wrench"></i>
                </button>
            </td>
        `;
        tbody.appendChild(newRow);
        
        // Scroll to and highlight the new row
        newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        newRow.style.backgroundColor = 'rgba(255, 107, 53, 0.2)';
        setTimeout(() => {
            newRow.style.backgroundColor = '';
        }, 2000);
    }

    addNewRouteRow(data) {
        const tbody = document.querySelector('#routesContent tbody');
        if (!tbody) return;

        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td><strong>${data.id}</strong></td>
            <td>${data.name}</td>
            <td>${data.distance}</td>
            <td>${data.duration}</td>
            <td><span class="badge ${this.getStatusBadge(data.status)}">${data.status}</span></td>
            <td>${data.vehicles}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning me-1">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(newRow);
        
        // Scroll to and highlight the new row
        newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        newRow.style.backgroundColor = 'rgba(255, 107, 53, 0.2)';
        setTimeout(() => {
            newRow.style.backgroundColor = '';
        }, 2000);
    }

    handleSaveSettings(button) {
        const form = button.closest('.card-modern');
        const formData = new FormData(form.querySelector('form') || form);
        
        this.showToast('Saving settings...', 'info');
        
        // Add loading state
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving...';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
            this.showToast('Settings saved successfully!', 'success');
        }, 1500);
    }

    updateCurrentTime() {
        const now = new Date();
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = now.toLocaleString();
        }
    }

    async loadDashboardData() {
        try {
            // Update stats
            this.updateStats();
            this.loadFleetData();
            this.loadAlerts();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    updateStats() {
        // Simulate real-time stats updates
        const stats = {
            activeDrivers: Math.floor(Math.random() * 10) + 20,
            activeVehicles: Math.floor(Math.random() * 5) + 15,
            activeRoutes: Math.floor(Math.random() * 3) + 10,
            safetyScore: Math.floor(Math.random() * 5) + 95
        };

        const elements = {
            'activeDrivers': stats.activeDrivers,
            'activeVehicles': stats.activeVehicles,
            'activeRoutes': stats.activeRoutes,
            'safetyScore': stats.safetyScore + '%'
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    async loadFleetData() {
        try {
            // Fetch real data from API
            const [driversResponse, testsResponse] = await Promise.all([
                fetch('/api/drivers'),
                fetch('/api/dashboard/tests/recent?hours=1')
            ]);
            
            const drivers = await driversResponse.json();
            const recentTests = await testsResponse.json();
            
            // Create fleet data with real ESP32 data
            const fleetData = drivers.map(driver => {
                // Find latest test for this driver
                const latestTest = recentTests.find(test => test.driverId === driver.driverId);
                
                let status = driver.status || 'Unknown';
                let location = 'Unknown Location';
                let speed = '0 mph';
                
                if (latestTest) {
                    // Update status based on alcohol test results
                    if (latestTest.result === 'FAIL') {
                        status = 'ENGINE LOCKED';
                        location = `🔒 Alcohol: ${(latestTest.alcoholLevel * 100).toFixed(3)}% BAC`;
                        speed = `Raw: ${latestTest.rawSensorValue || 'N/A'}`;
                    } else if (latestTest.rawSensorValue >= 700) {
                        status = 'WARNING';
                        location = `⚠️ Alcohol: ${(latestTest.alcoholLevel * 100).toFixed(3)}% BAC`;
                        speed = `Raw: ${latestTest.rawSensorValue || 'N/A'}`;
                    } else {
                        status = 'SAFE';
                        location = `✅ Alcohol: ${(latestTest.alcoholLevel * 100).toFixed(3)}% BAC`;
                        speed = `Raw: ${latestTest.rawSensorValue || 'N/A'}`;
                    }
                }
                
                return {
                    vehicle: driver.vehicleId || 'N/A',
                    driver: driver.name,
                    status: status,
                    location: location,
                    speed: speed,
                    lastUpdate: latestTest ? new Date(latestTest.timestamp).toLocaleTimeString() : 'No data'
                };
            });

            const tbody = document.getElementById('fleetTableBody');
            if (tbody) {
                tbody.innerHTML = fleetData.map(item => `
                    <tr>
                        <td><strong>${item.vehicle}</strong></td>
                        <td>${item.driver}</td>
                        <td><span class="badge ${this.getStatusBadge(item.status)}">${item.status}</span></td>
                        <td>${item.location}</td>
                        <td>${item.speed}</td>
                    </tr>
                `).join('');
            }
            
            // Update the ESP32 specific display if DR001 exists
            const esp32Driver = drivers.find(d => d.driverId === 'DR001');
            if (esp32Driver) {
                this.updateESP32Display(esp32Driver, recentTests);
            }
            
        } catch (error) {
            console.error('Error loading fleet data:', error);
            // Fallback to sample data if API fails
            this.loadSampleFleetData();
        }
    }
    
    loadSampleFleetData() {
        const fleetData = [
            { vehicle: 'TRK-001', driver: 'John Smith', status: 'En Route', location: 'Highway 101', speed: '65 mph' },
            { vehicle: 'TRK-002', driver: 'Sarah Johnson', status: 'Loading', location: 'Warehouse A', speed: '0 mph' },
            { vehicle: 'TRK-003', driver: 'Mike Wilson', status: 'En Route', location: 'Downtown', speed: '45 mph' },
            { vehicle: 'TRK-004', driver: 'Lisa Brown', status: 'Delivered', location: 'Client Site', speed: '0 mph' },
            { vehicle: 'TRK-005', driver: 'David Garcia', status: 'Maintenance', location: 'Service Center', speed: '0 mph' }
        ];

        const tbody = document.getElementById('fleetTableBody');
        if (tbody) {
            tbody.innerHTML = fleetData.map(item => `
                <tr>
                    <td><strong>${item.vehicle}</strong></td>
                    <td>${item.driver}</td>
                    <td><span class="badge ${this.getStatusBadge(item.status)}">${item.status}</span></td>
                    <td>${item.location}</td>
                    <td>${item.speed}</td>
                </tr>
            `).join('');
        }
    }

    getStatusBadge(status) {
        const badges = {
            'En Route': 'bg-primary',
            'Loading': 'bg-warning text-dark',
            'Delivered': 'bg-success',
            'Maintenance': 'bg-danger',
            'Idle': 'bg-secondary',
            'SAFE': 'bg-success',
            'WARNING': 'bg-warning text-dark',
            'ENGINE LOCKED': 'bg-danger',
            'Active': 'bg-success',
            'On Trip': 'bg-primary',
            'Off Duty': 'bg-secondary',
            'Parked': 'bg-info'
        };
        return badges[status] || 'bg-secondary';
    }
    
    updateESP32Display(driver, recentTests) {
        // Find the latest test for DR001 (ESP32 driver)
        const latestTest = recentTests.find(test => test.driverId === 'DR001');
        
        if (latestTest) {
            // Update ESP32 status section
            const rawValueElement = document.getElementById('esp32RawValue');
            const alcoholLevelElement = document.getElementById('esp32AlcoholLevel');
            const engineStatusElement = document.getElementById('esp32EngineStatus');
            const lastUpdateElement = document.getElementById('esp32LastUpdate');
            
            if (rawValueElement) {
                rawValueElement.textContent = latestTest.rawSensorValue || 'N/A';
                rawValueElement.style.color = latestTest.rawSensorValue >= 1000 ? '#E74C3C' : 
                                            latestTest.rawSensorValue >= 700 ? '#F39C12' : '#27AE60';
            }
            
            if (alcoholLevelElement) {
                alcoholLevelElement.textContent = (latestTest.alcoholLevel * 100).toFixed(3) + '%';
                alcoholLevelElement.style.color = latestTest.result === 'FAIL' ? '#E74C3C' : '#27AE60';
            }
            
            if (engineStatusElement) {
                const status = latestTest.result === 'FAIL' ? '🔒 LOCKED' : '🔓 UNLOCKED';
                engineStatusElement.textContent = status;
                engineStatusElement.style.color = latestTest.result === 'FAIL' ? '#E74C3C' : '#27AE60';
            }
            
            if (lastUpdateElement) {
                lastUpdateElement.textContent = new Date(latestTest.timestamp).toLocaleTimeString();
            }
            
            // Update dashboard stats with ESP32 data
            const safetyScoreElement = document.getElementById('safetyScore');
            if (safetyScoreElement) {
                const isLocked = latestTest.result === 'FAIL';
                const safetyScore = isLocked ? '0%' : '98%';
                safetyScoreElement.textContent = safetyScore;
                safetyScoreElement.style.color = isLocked ? '#E74C3C' : '#27AE60';
            }
            
            // Add ESP32 status to alerts if engine is locked
            if (latestTest.result === 'FAIL') {
                this.addESP32Alert(latestTest);
            }
        } else {
            // No data available
            const elements = ['esp32RawValue', 'esp32AlcoholLevel', 'esp32EngineStatus', 'esp32LastUpdate'];
            elements.forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = 'No Data';
                    element.style.color = '#95A5A6';
                }
            });
        }
    }
    
    addESP32Alert(testData) {
        const alertsContainer = document.getElementById('recentAlerts');
        if (alertsContainer) {
            const esp32Alert = `
                <div class="alert-modern alert-danger-modern mb-2">
                    <div class="d-flex align-items-start">
                        <i class="fas fa-times-circle me-2 mt-1"></i>
                        <div class="flex-grow-1">
                            <div class="fw-bold">🚨 ESP32 ALCOHOL DETECTION - ENGINE LOCKED</div>
                            <div>Driver DR001: Raw sensor ${testData.rawSensorValue} ≥ 1000 (threshold)</div>
                            <div>BAC Level: ${(testData.alcoholLevel * 100).toFixed(3)}%</div>
                            <small class="text-muted">${new Date(testData.timestamp).toLocaleTimeString()}</small>
                        </div>
                    </div>
                </div>
            `;
            
            // Add to top of alerts
            alertsContainer.insertAdjacentHTML('afterbegin', esp32Alert);
        }
    }

    loadAlerts() {
        const alerts = [
            { type: 'warning', message: 'Driver TRK-002 exceeded speed limit on Route 45', time: '5 min ago', icon: 'fa-exclamation-triangle' },
            { type: 'success', message: 'Vehicle TRK-001 completed delivery ahead of schedule', time: '12 min ago', icon: 'fa-check-circle' },
            { type: 'danger', message: 'Alcohol test failed - Driver DR003 suspended', time: '1 hour ago', icon: 'fa-times-circle' },
            { type: 'info', message: 'Maintenance scheduled for TRK-005 tomorrow', time: '2 hours ago', icon: 'fa-info-circle' }
        ];

        const alertsContainer = document.getElementById('recentAlerts');
        if (alertsContainer) {
            alertsContainer.innerHTML = alerts.map(alert => `
                <div class="alert-modern alert-${alert.type}-modern mb-2">
                    <div class="d-flex align-items-start">
                        <i class="fas ${alert.icon} me-2 mt-1"></i>
                        <div class="flex-grow-1">
                            <div class="fw-bold">${alert.message}</div>
                            <small class="text-muted">${alert.time}</small>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    showSection(sectionName) {
        console.log(`Showing section: ${sectionName}`); // Debug log
        
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
        });

        // Show selected section
        const targetSection = document.getElementById(sectionName + '-section');
        if (targetSection) {
            targetSection.style.display = 'block';
            console.log(`Found existing section: ${sectionName}`); // Debug log
        } else {
            // If section doesn't exist, create a placeholder
            console.log(`Creating new section: ${sectionName}`); // Debug log
            this.createPlaceholderSection(sectionName);
            
            // Show the newly created section
            setTimeout(() => {
                const newSection = document.getElementById(sectionName + '-section');
                if (newSection) {
                    newSection.style.display = 'block';
                    console.log(`Showing newly created section: ${sectionName}`); // Debug log
                }
            }, 100);
        }

        // Update active nav link
        document.querySelectorAll('.nav-link-modern').forEach(link => {
            link.classList.remove('active');
        });

        // Find and activate the correct nav link
        const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    createPlaceholderSection(sectionName) {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;

        const sectionTitles = {
            'drivers': 'Driver Management',
            'vehicles': 'Fleet Management',
            'monitoring': 'Live Tracking',
            'analytics': 'Analytics & Reports',
            'routes': 'Route Management',
            'alerts': 'Alert Management',
            'reports': 'Reports & Export',
            'settings': 'System Settings'
        };

        const sectionIcons = {
            'drivers': 'fa-users',
            'vehicles': 'fa-truck',
            'monitoring': 'fa-satellite-dish',
            'analytics': 'fa-chart-bar',
            'routes': 'fa-route',
            'alerts': 'fa-exclamation-triangle',
            'reports': 'fa-file-alt',
            'settings': 'fa-cog'
        };

        const existingSection = document.getElementById(sectionName + '-section');
        if (existingSection) {
            existingSection.remove();
        }

        const sectionHTML = `
            <div id="${sectionName}-section" class="content-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h1 class="h2 mb-1 text-white">
                            <i class="fas ${sectionIcons[sectionName] || 'fa-cog'} me-3"></i>
                            ${sectionTitles[sectionName] || 'Section'}
                        </h1>
                        <p class="text-light opacity-75">Manage and monitor your ${sectionName} efficiently</p>
                    </div>
                    <button class="btn-modern btn-primary-modern" data-refresh="${sectionName}">
                        <i class="fas fa-sync-alt me-2"></i>Refresh
                    </button>
                </div>
                <div class="card-modern">
                    <div class="card-body-modern">
                        <div id="${sectionName}Content">
                            <div class="text-center py-5">
                                <i class="fas ${sectionIcons[sectionName] || 'fa-cog'} fa-4x text-muted mb-3"></i>
                                <h4>${sectionTitles[sectionName] || 'Section'}</h4>
                                <p class="text-muted">This section is under development. Content will be loaded here.</p>
                                <button class="btn-modern btn-outline-modern" data-load-sample="${sectionName}">
                                    <i class="fas fa-plus me-2"></i>Load Sample Data
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        mainContent.insertAdjacentHTML('beforeend', sectionHTML);
        
        // Add event listeners for the new buttons
        const refreshBtn = document.querySelector(`[data-refresh="${sectionName}"]`);
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.showToast(`Refreshing ${sectionName}...`, 'info');
            });
        }
        
        const loadSampleBtn = document.querySelector(`[data-load-sample="${sectionName}"]`);
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener('click', () => {
                this.loadSampleDataForSection(sectionName);
            });
        }
        
        // Auto-load sample data after a short delay
        setTimeout(() => {
            this.loadSampleDataForSection(sectionName);
        }, 2500); // Increased delay to ensure DOM is ready
    }

    loadSectionData(sectionName) {
        console.log(`Loading section data for: ${sectionName}`); // Debug log
        
        switch(sectionName) {
            case 'analytics':
                this.loadAnalyticsData();
                break;
            case 'drivers':
                console.log('Loading drivers data directly'); // Debug log
                this.loadDriversData();
                break;
            case 'vehicles':
                console.log('Loading vehicles data directly'); // Debug log
                this.loadVehiclesData();
                break;
            case 'monitoring':
                console.log('Loading monitoring data directly'); // Debug log
                this.loadMonitoringData();
                break;
            case 'routes':
                console.log('Loading routes data directly'); // Debug log
                this.loadRoutesData();
                break;
            case 'alerts':
                console.log('Loading alerts data directly'); // Debug log
                this.loadAlertsData();
                break;
            case 'reports':
                console.log('Loading reports data directly'); // Debug log
                this.loadReportsData();
                break;
            case 'settings':
                console.log('Loading settings data directly'); // Debug log
                this.loadSettingsData();
                break;
            default:
                console.log('Loading sample data for:', sectionName); // Debug log
                // Auto-load sample data for any section
                this.loadSampleDataForSection(sectionName);
                break;
        }
    }

    loadAnalyticsData() {
        const analyticsContent = document.getElementById('analyticsContent');
        if (analyticsContent) {
            analyticsContent.innerHTML = `
                <div class="row mb-4">
                    <div class="col-12">
                        <div class="card-modern">
                            <div class="card-header-modern d-flex justify-content-between align-items-center">
                                <h5 class="mb-0">
                                    <i class="fas fa-brain me-2"></i>
                                    AI-Powered Analytics
                                </h5>
                                <button class="btn btn-light btn-sm" id="analyticsRunBtn">
                                    <i class="fas fa-play me-2"></i>Run Analysis
                                </button>
                            </div>
                            <div class="card-body-modern">
                                <div id="python-analytics-results">
                                    <div class="text-center text-muted">
                                        <i class="fas fa-chart-line fa-3x mb-3"></i>
                                        <p>Click "Run Analysis" to generate AI-powered insights</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Add event listener for the analytics button
            const analyticsBtn = document.getElementById('analyticsRunBtn');
            if (analyticsBtn) {
                analyticsBtn.addEventListener('click', this.runPythonAnalytics.bind(this));
            }
        }
    }

    async runPythonAnalytics() {
        const resultsDiv = document.getElementById('python-analytics-results');
        if (!resultsDiv) return;

        resultsDiv.innerHTML = `
            <div class="text-center">
                <div class="loading-modern"></div>
                <p class="mt-2">Running AI analysis...</p>
            </div>
        `;
        
        try {
            const response = await fetch('/api/python-analytics/dashboard-analytics');
            const result = await response.json();
            
            if (result.success) {
                this.displayPythonAnalytics(result.data);
            } else {
                resultsDiv.innerHTML = '<div class="alert-modern alert-danger-modern">Failed to run analytics: ' + (result.error || 'Unknown error') + '</div>';
            }
        } catch (error) {
            resultsDiv.innerHTML = '<div class="alert-modern alert-danger-modern">Error: ' + error.message + '</div>';
        }
    }

    displayPythonAnalytics(data) {
        const resultsDiv = document.getElementById('python-analytics-results');
        if (!resultsDiv) return;
        
        let html = '<div class="row">';
        
        // Alcohol Analysis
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
                                        <span class="badge bg-${data.alcohol.risk_assessment === 'LOW' ? 'success' : 'warning'}">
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
        
        // Behavior Analysis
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
                        <h6 class="mb-0"><i class="fas fa-lightbulb me-2"></i>AI Recommendations</h6>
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

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobileOverlay');
        
        if (window.innerWidth <= 992) {
            sidebar.classList.toggle('show');
            if (overlay) {
                overlay.style.display = sidebar.classList.contains('show') ? 'block' : 'none';
            }
        }
    }

    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobileOverlay');
        
        sidebar.classList.remove('show');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    refreshDashboard() {
        this.loadDashboardData();
        
        // Add visual feedback
        const btn = event?.target;
        if (btn) {
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-sync-alt fa-spin me-2"></i>Refreshing...';
            btn.disabled = true;
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            }, 2000);
        }
        
        this.showToast('Dashboard refreshed successfully!', 'success');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = '/modern-login.html';
        }
    }

    showProfile() {
        // Get current user info from localStorage
        const userEmail = localStorage.getItem('userEmail') || 'admin@transport.com';
        const userName = localStorage.getItem('userName') || 'Admin';
        const userRole = localStorage.getItem('userRole') || 'Administrator';
        
        // Create profile modal
        const modalHTML = `
            <div class="modal fade" id="profileModal" tabindex="-1" style="z-index: 10000;">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content" style="background: var(--secondary-blue); border: 1px solid rgba(255,255,255,0.1);">
                        <div class="modal-header" style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <h5 class="modal-title text-white">
                                <i class="fas fa-user-circle me-2"></i>User Profile
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-4 text-center mb-4">
                                    <div class="profile-avatar mb-3" style="width: 150px; height: 150px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                                        <i class="fas fa-user" style="font-size: 60px; color: white;"></i>
                                    </div>
                                    <h5 class="text-white mb-1">${userName}</h5>
                                    <p class="text-muted">${userRole}</p>
                                </div>
                                <div class="col-md-8">
                                    <form id="profileForm">
                                        <div class="mb-3">
                                            <label class="form-label text-white">Full Name</label>
                                            <input type="text" class="form-control" name="name" value="${userName}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-white">Email Address</label>
                                            <input type="email" class="form-control" name="email" value="${userEmail}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-white">Role</label>
                                            <input type="text" class="form-control" value="${userRole}" disabled>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-white">Phone Number</label>
                                            <input type="tel" class="form-control" name="phone" placeholder="+1 (555) 123-4567">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-white">Department</label>
                                            <select class="form-select" name="department">
                                                <option>Fleet Management</option>
                                                <option>Operations</option>
                                                <option>Safety & Compliance</option>
                                                <option>Administration</option>
                                            </select>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            
                            <hr style="border-color: rgba(255,255,255,0.1);">
                            
                            <div class="row">
                                <div class="col-12">
                                    <h6 class="text-white mb-3">
                                        <i class="fas fa-lock me-2"></i>Change Password
                                    </h6>
                                    <form id="passwordForm">
                                        <div class="row">
                                            <div class="col-md-4 mb-3">
                                                <label class="form-label text-white">Current Password</label>
                                                <input type="password" class="form-control" name="currentPassword">
                                            </div>
                                            <div class="col-md-4 mb-3">
                                                <label class="form-label text-white">New Password</label>
                                                <input type="password" class="form-control" name="newPassword">
                                            </div>
                                            <div class="col-md-4 mb-3">
                                                <label class="form-label text-white">Confirm Password</label>
                                                <input type="password" class="form-control" name="confirmPassword">
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer" style="border-top: 1px solid rgba(255,255,255,0.1);">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn-modern btn-primary-modern" id="saveProfileBtn">
                                <i class="fas fa-save me-2"></i>Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if any
        const existingModal = document.getElementById('profileModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Show modal
        const modal = document.getElementById('profileModal');
        const bootstrapModal = new bootstrap.Modal(modal);
        
        // Add save button handler
        const saveBtn = modal.querySelector('#saveProfileBtn');
        saveBtn.addEventListener('click', () => {
            const profileForm = modal.querySelector('#profileForm');
            const formData = new FormData(profileForm);
            
            // Save to localStorage
            localStorage.setItem('userName', formData.get('name'));
            localStorage.setItem('userEmail', formData.get('email'));
            
            // Update display
            const currentUserSpan = document.getElementById('currentUser');
            if (currentUserSpan) {
                currentUserSpan.textContent = formData.get('name');
            }
            
            this.showToast('Profile updated successfully!', 'success');
            bootstrapModal.hide();
        });
        
        // Clean up modal when hidden
        modal.addEventListener('hidden.bs.modal', () => {
            modal.remove();
        });
        
        bootstrapModal.show();
    }
    updateDriverLocationOnMap(data) {
        const { driverId, driverName, latitude, longitude, speed, accuracy, timestamp } = data;
        
        if (!this.map || !latitude || !longitude) {
            console.log('Map not initialized or invalid coordinates');
            return;
        }
        
        console.log(`Updating ${driverId} location on map: ${latitude}, ${longitude}`);
        
        // Create vehicle object for updateVehicleOnMap
        const vehicle = {
            vehicleId: driverId,
            driverId: driverId,
            driverName: driverName || 'Driver',
            latitude: latitude,
            longitude: longitude,
            speed: speed || 0,
            status: 'Live Tracking',
            address: 'Real-time Location',
            model: 'Live',
            heading: data.heading || 0,
            lastUpdated: timestamp || new Date().toISOString()
        };
        
        // Update or create marker on map
        this.updateVehicleOnMap(vehicle);
        
        // Update vehicle list
        this.updateVehicleList();
        
        // Show toast notification (only for first update or significant changes)
        if (!this.lastLocationUpdate || !this.lastLocationUpdate[driverId]) {
            this.lastLocationUpdate = this.lastLocationUpdate || {};
            this.lastLocationUpdate[driverId] = Date.now();
            this.showToast(`${driverName} is now sharing location`, 'info');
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

    handleRealtimeUpdate(data) {
        // Handle real-time updates from socket
        console.log('Real-time ESP32 update:', data);
        
        // Refresh fleet data to show latest ESP32 readings
        this.loadFleetData();
        
        // Show toast notification for ESP32 updates
        if (data.driverId === 'DR001') {
            const status = data.result === 'FAIL' ? 'ENGINE LOCKED' : 'SAFE';
            const message = `ESP32 Update: ${status} - Raw: ${data.rawSensorValue || 'N/A'}`;
            const type = data.result === 'FAIL' ? 'error' : 'success';
            this.showToast(message, type);
        }
    }

    updateRealtimeDisplay(data) {
        // Update real-time display elements
        console.log('Real-time display update:', data);
        
        // Update specific elements for ESP32 data
        if (data.driverId === 'DR001') {
            // Update the fleet table row for DR001
            const fleetTable = document.getElementById('fleetTableBody');
            if (fleetTable) {
                const dr001Row = Array.from(fleetTable.querySelectorAll('tr')).find(row => 
                    row.textContent.includes('DR001') || row.textContent.includes('John Smith')
                );
                
                if (dr001Row) {
                    const cells = dr001Row.querySelectorAll('td');
                    if (cells.length >= 5) {
                        // Update status
                        const status = data.result === 'FAIL' ? 'ENGINE LOCKED' : 'SAFE';
                        cells[2].innerHTML = `<span class="badge ${this.getStatusBadge(status)}">${status}</span>`;
                        
                        // Update location with alcohol data
                        const alcoholPercent = (data.alcoholLevel * 100).toFixed(3);
                        const icon = data.result === 'FAIL' ? '🔒' : '✅';
                        cells[3].textContent = `${icon} Alcohol: ${alcoholPercent}% BAC`;
                        
                        // Update speed with raw sensor value
                        cells[4].textContent = `Raw: ${data.rawSensorValue || 'N/A'}`;
                    }
                }
            }
        }
    }

    // Admin Control Functions
    async emergencyUnlock() {
        if (!confirm('🚨 EMERGENCY UNLOCK: Are you sure you want to immediately unlock the engine and reset the driver?')) {
            return;
        }
        
        this.showToast('🚨 Emergency unlock initiated...', 'warning');
        
        try {
            const response = await fetch('/api/admin/emergency-unlock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'emergency_unlock', adminId: 'ADMIN001' })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('✅ EMERGENCY UNLOCK completed successfully!', 'success');
                this.showToast('🔓 Engine unlocked, driver activated', 'success');
                
                // Refresh dashboard data
                setTimeout(() => {
                    this.loadDashboardData();
                }, 1000);
            } else {
                this.showToast('❌ Emergency unlock failed: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('❌ Emergency unlock error: ' + error.message, 'error');
        }
    }

    async fullReset() {
        if (!confirm('⚠️ FULL SYSTEM RESET: This will clear ALL data and reset everything. Are you sure?')) {
            return;
        }
        
        if (!confirm('🔄 This action cannot be undone. Continue with FULL RESET?')) {
            return;
        }
        
        this.showToast('🔄 Full system reset initiated...', 'warning');
        
        try {
            const response = await fetch('/api/admin/full-reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'full_reset', adminId: 'ADMIN001' })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('✅ FULL SYSTEM RESET completed!', 'success');
                this.showToast(`🔄 Cleared ${result.cleared.tests} tests and ${result.cleared.alerts} alerts`, 'success');
                
                // Refresh dashboard data
                setTimeout(() => {
                    this.loadDashboardData();
                }, 1000);
            } else {
                this.showToast('❌ Full reset failed: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('❌ Full reset error: ' + error.message, 'error');
        }
    }

    async activateDriver() {
        this.showToast('Activating driver DR001...', 'info');
        
        try {
            const response = await fetch('/api/admin/activate-driver', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ driverId: 'DR001' })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('✅ Driver DR001 activated successfully!', 'success');
                setTimeout(() => this.loadDashboardData(), 1000);
            } else {
                this.showToast('❌ Driver activation failed: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('❌ Driver activation error: ' + error.message, 'error');
        }
    }

    async unlockVehicle() {
        this.showToast('Unlocking vehicle VH001...', 'info');
        
        try {
            const response = await fetch('/api/admin/unlock-vehicle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vehicleId: 'VH001' })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('✅ Vehicle VH001 unlocked successfully!', 'success');
                setTimeout(() => this.loadDashboardData(), 1000);
            } else {
                this.showToast('❌ Vehicle unlock failed: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('❌ Vehicle unlock error: ' + error.message, 'error');
        }
    }

    async clearAttempts() {
        this.showToast('Clearing drunk attempts for DR001...', 'info');
        
        try {
            const response = await fetch('/api/admin/clear-attempts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ driverId: 'DR001' })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('✅ Drunk attempts cleared successfully!', 'success');
                setTimeout(() => this.loadDashboardData(), 1000);
            } else {
                this.showToast('❌ Clear attempts failed: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('❌ Clear attempts error: ' + error.message, 'error');
        }
    }

    async fireDriver() {
        if (!confirm('Are you sure you want to fire this driver?')) {
            return;
        }
        this.showToast('Firing driver...', 'info');
        this.logAdminAction('Fire Driver', 'Driver termination initiated');
    }

    async lockVehicle() {
        this.showToast('Locking vehicle...', 'info');
        this.logAdminAction('Lock Vehicle', 'Vehicle engine locked');
    }

    async checkVehicleStatus() {
        this.showToast('Checking vehicle status...', 'info');
        this.logAdminAction('Check Status', 'Vehicle status check requested');
    }

    async simulateAlcoholTest() {
        this.showToast('Simulating alcohol test...', 'info');
        this.logAdminAction('Simulate Test', 'Alcohol test simulation started');
    }

    async startAlcoholTest() {
        this.showToast('Starting alcohol test...', 'info');
        this.logAdminAction('Start Test', 'Alcohol test initiated');
    }

    setupAdminControls() {
        // Admin controls are already set up in setupEventListeners
        console.log('Admin controls initialized');
    }

    toggleAdminControls() {
        const controlsBody = document.getElementById('adminControlsBody');
        const toggleBtn = document.getElementById('toggleAdminControls');
        
        if (controlsBody && toggleBtn) {
            if (controlsBody.style.display === 'none') {
                controlsBody.style.display = 'block';
                toggleBtn.innerHTML = '<i class="fas fa-cog me-2"></i>Hide Controls';
            } else {
                controlsBody.style.display = 'none';
                toggleBtn.innerHTML = '<i class="fas fa-cog me-2"></i>Show Controls';
            }
        }
    }

    logAdminAction(action, details) {
        const logDiv = document.getElementById('adminActionLog');
        if (logDiv) {
            const timestamp = new Date().toLocaleTimeString();
            const logEntry = document.createElement('div');
            logEntry.style.marginBottom = '5px';
            logEntry.style.color = '#4CAF50';
            logEntry.innerHTML = `[${timestamp}] ${action}: ${details}`;
            logDiv.insertBefore(logEntry, logDiv.firstChild);
        }
    }

    // Sample data loading methods for all sections
    loadSampleDataForSection(sectionName) {
        this.showToast(`Loading sample data for ${sectionName}...`, 'info');
        
        setTimeout(() => {
            const contentDiv = document.getElementById(sectionName + 'Content');
            if (contentDiv) {
                switch(sectionName) {
                    case 'drivers':
                        this.loadDriversSampleData(contentDiv);
                        break;
                    case 'vehicles':
                        this.loadVehiclesSampleData(contentDiv);
                        break;
                    case 'monitoring':
                        this.loadMonitoringSampleData(contentDiv);
                        break;
                    case 'routes':
                        this.loadRoutesSampleData(contentDiv);
                        break;
                    case 'alerts':
                        this.loadAlertsSampleData(contentDiv);
                        break;
                    case 'reports':
                        this.loadReportsSampleData(contentDiv);
                        break;
                    case 'settings':
                        this.loadSettingsSampleData(contentDiv);
                        break;
                    default:
                        this.loadGenericSampleData(contentDiv, sectionName);
                        break;
                }
                this.showToast(`Sample data loaded for ${sectionName}!`, 'success');
            } else {
                console.error(`Content div not found for section: ${sectionName}`);
                this.showToast(`Error loading data for ${sectionName}`, 'error');
            }
        }, 2000); // Increased delay to ensure DOM is ready
    }

    loadDriversData() {
        console.log('loadDriversData called'); // Debug log
        
        // Wait for content div to exist
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('driversContent');
            if (contentDiv) {
                console.log('Found driversContent div, loading data'); // Debug log
                this.loadDriversSampleData(contentDiv);
            } else {
                console.log('driversContent div not found, retrying...'); // Debug log
                setTimeout(waitForContentDiv, 500);
            }
        };
        
        waitForContentDiv();
    }

    loadDriversSampleData(contentDiv) {
        const driversData = [
            { id: 'DR001', name: 'John Smith', status: 'Active', vehicle: 'TRK-001', trips: 45, rating: 4.8 },
            { id: 'DR002', name: 'Sarah Johnson', status: 'On Trip', vehicle: 'TRK-002', trips: 38, rating: 4.9 },
            { id: 'DR003', name: 'Mike Wilson', status: 'Off Duty', vehicle: 'TRK-003', trips: 52, rating: 4.7 },
            { id: 'DR004', name: 'Lisa Brown', status: 'Active', vehicle: 'TRK-004', trips: 41, rating: 4.6 },
            { id: 'DR005', name: 'David Garcia', status: 'Maintenance', vehicle: 'TRK-005', trips: 33, rating: 4.8 }
        ];

        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4><i class="fas fa-users me-2"></i>Driver Management</h4>
                        <button class="btn-modern btn-primary-modern">
                            <i class="fas fa-plus me-2"></i>Add Driver
                        </button>
                    </div>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Driver ID</th>
                                            <th>Name</th>
                                            <th>Status</th>
                                            <th>Vehicle</th>
                                            <th>Total Trips</th>
                                            <th>Rating</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${driversData.map(driver => `
                                            <tr>
                                                <td><strong>${driver.id}</strong></td>
                                                <td>${driver.name}</td>
                                                <td><span class="badge ${this.getStatusBadge(driver.status)}">${driver.status}</span></td>
                                                <td>${driver.vehicle}</td>
                                                <td>${driver.trips}</td>
                                                <td>
                                                    <div class="d-flex align-items-center">
                                                        <span class="me-2">${driver.rating}</span>
                                                        <div class="stars">
                                                            ${'★'.repeat(Math.floor(driver.rating))}${'☆'.repeat(5-Math.floor(driver.rating))}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <button class="btn btn-sm btn-outline-primary me-1">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-danger">
                                                        <i class="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadVehiclesData() {
        console.log('loadVehiclesData called'); // Debug log
        
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('vehiclesContent');
            if (contentDiv) {
                console.log('Found vehiclesContent div, loading data'); // Debug log
                this.loadVehiclesSampleData(contentDiv);
            } else {
                console.log('vehiclesContent div not found, retrying...'); // Debug log
                setTimeout(waitForContentDiv, 500);
            }
        };
        
        waitForContentDiv();
    }

    loadVehiclesSampleData(contentDiv) {
        const vehiclesData = [
            { id: 'TRK-001', model: 'Volvo FH16', driver: 'John Smith', status: 'En Route', fuel: 85, mileage: 45230 },
            { id: 'TRK-002', model: 'Mercedes Actros', driver: 'Sarah Johnson', status: 'Loading', fuel: 92, mileage: 38450 },
            { id: 'TRK-003', model: 'Scania R500', driver: 'Mike Wilson', status: 'Parked', fuel: 67, mileage: 52100 },
            { id: 'TRK-004', model: 'MAN TGX', driver: 'Lisa Brown', status: 'Delivered', fuel: 78, mileage: 41890 },
            { id: 'TRK-005', model: 'DAF XF', driver: 'David Garcia', status: 'Maintenance', fuel: 45, mileage: 33670 }
        ];

        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4><i class="fas fa-truck me-2"></i>Fleet Management</h4>
                        <button class="btn-modern btn-primary-modern">
                            <i class="fas fa-plus me-2"></i>Add Vehicle
                        </button>
                    </div>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Vehicle ID</th>
                                            <th>Model</th>
                                            <th>Driver</th>
                                            <th>Status</th>
                                            <th>Fuel Level</th>
                                            <th>Mileage</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${vehiclesData.map(vehicle => `
                                            <tr>
                                                <td><strong>${vehicle.id}</strong></td>
                                                <td>${vehicle.model}</td>
                                                <td>${vehicle.driver}</td>
                                                <td><span class="badge ${this.getStatusBadge(vehicle.status)}">${vehicle.status}</span></td>
                                                <td>
                                                    <div class="d-flex align-items-center">
                                                        <div class="progress me-2" style="width: 60px; height: 8px;">
                                                            <div class="progress-bar ${vehicle.fuel > 70 ? 'bg-success' : vehicle.fuel > 30 ? 'bg-warning' : 'bg-danger'}" 
                                                                 style="width: ${vehicle.fuel}%"></div>
                                                        </div>
                                                        <span>${vehicle.fuel}%</span>
                                                    </div>
                                                </td>
                                                <td>${vehicle.mileage.toLocaleString()} km</td>
                                                <td>
                                                    <button class="btn btn-sm btn-outline-primary me-1">
                                                        <i class="fas fa-eye"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-warning">
                                                        <i class="fas fa-wrench"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadMonitoringData() {
        console.log('loadMonitoringData called - using existing HTML structure');
        
        // The HTML already has the monitoring section with trackingMap
        // Just initialize the map directly
        setTimeout(() => {
            this.initializeVehicleMap();
        }, 500);
    }

    loadMonitoringSampleData(contentDiv) {
        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <h4><i class="fas fa-satellite-dish me-2"></i>Live GPS Tracking</h4>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="row">
                                <div class="col-lg-8">
                                    <div class="map-controls mb-3">
                                        <button class="btn btn-sm btn-outline-primary me-2" id="centerMapBtn">
                                            <i class="fas fa-crosshairs me-1"></i>Center Map
                                        </button>
                                        <button class="btn btn-sm btn-outline-success me-2" id="trackAllBtn">
                                            <i class="fas fa-eye me-1"></i>Track All
                                        </button>
                                        <button class="btn btn-sm btn-outline-warning me-2" id="refreshLocationBtn">
                                            <i class="fas fa-sync-alt me-1"></i>Refresh
                                        </button>
                                        <a href="/mobile-gps-tracker.html" class="btn btn-sm btn-outline-info me-2" target="_blank">
                                            <i class="fas fa-mobile-alt me-1"></i>Mobile Tracker
                                        </a>
                                    </div>
                                    <div id="vehicleMap" style="height: 500px; border-radius: 8px; border: 2px solid rgba(255,255,255,0.1); background: #1a1a2e;"></div>
                                </div>
                                <div class="col-lg-4">
                                    <div class="tracking-info">
                                        <div class="d-flex justify-content-between align-items-center mb-3">
                                            <h6>Active Vehicles</h6>
                                            <span class="badge bg-success" id="activeVehicleCount">0</span>
                                        </div>
                                        <div class="vehicle-list" id="vehicleTrackingList" style="max-height: 500px; overflow-y: auto;">
                                            <div class="text-center text-muted py-4">
                                                <i class="fas fa-spinner fa-spin fa-2x mb-2"></i>
                                                <p>Loading GPS data...</p>
                                            </div>
                                        </div>
                                        
                                        <div class="mt-4">
                                            <h6>Map Legend</h6>
                                            <div class="legend-item d-flex align-items-center mb-2">
                                                <div class="legend-marker bg-success me-2" style="width: 12px; height: 12px; border-radius: 50%;"></div>
                                                <small>En Route</small>
                                            </div>
                                            <div class="legend-item d-flex align-items-center mb-2">
                                                <div class="legend-marker bg-warning me-2" style="width: 12px; height: 12px; border-radius: 50%;"></div>
                                                <small>Loading</small>
                                            </div>
                                            <div class="legend-item d-flex align-items-center mb-2">
                                                <div class="legend-marker bg-secondary me-2" style="width: 12px; height: 12px; border-radius: 50%;"></div>
                                                <small>Parked</small>
                                            </div>
                                            <div class="legend-item d-flex align-items-center mb-2">
                                                <div class="legend-marker bg-danger me-2" style="width: 12px; height: 12px; border-radius: 50%;"></div>
                                                <small>Maintenance</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize the map after the HTML is loaded
        setTimeout(() => {
            this.initializeVehicleMap();
        }, 500);
    }

    loadRoutesData() {
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('routesContent');
            if (contentDiv) {
                this.loadRoutesSampleData(contentDiv);
            } else {
                setTimeout(waitForContentDiv, 500);
            }
        };
        waitForContentDiv();
    }

    loadRoutesSampleData(contentDiv) {
        const routesData = [
            { id: 'RT-001', name: 'Downtown Express', distance: '45 km', duration: '1h 15m', status: 'Active', vehicles: 3 },
            { id: 'RT-002', name: 'Industrial Loop', distance: '67 km', duration: '2h 30m', status: 'Active', vehicles: 2 },
            { id: 'RT-003', name: 'Airport Shuttle', distance: '23 km', duration: '45m', status: 'Scheduled', vehicles: 1 },
            { id: 'RT-004', name: 'Port Connection', distance: '89 km', duration: '3h 10m', status: 'Active', vehicles: 4 },
            { id: 'RT-005', name: 'Suburban Delivery', distance: '34 km', duration: '1h 45m', status: 'Maintenance', vehicles: 0 }
        ];

        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4><i class="fas fa-route me-2"></i>Route Management</h4>
                        <button class="btn-modern btn-primary-modern">
                            <i class="fas fa-plus me-2"></i>Create Route
                        </button>
                    </div>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Route ID</th>
                                            <th>Name</th>
                                            <th>Distance</th>
                                            <th>Duration</th>
                                            <th>Status</th>
                                            <th>Active Vehicles</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${routesData.map(route => `
                                            <tr>
                                                <td><strong>${route.id}</strong></td>
                                                <td>${route.name}</td>
                                                <td>${route.distance}</td>
                                                <td>${route.duration}</td>
                                                <td><span class="badge ${this.getStatusBadge(route.status)}">${route.status}</span></td>
                                                <td>${route.vehicles}</td>
                                                <td>
                                                    <button class="btn btn-sm btn-outline-primary me-1">
                                                        <i class="fas fa-eye"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-warning me-1">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-danger">
                                                        <i class="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadAlertsData() {
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('alertsContent');
            if (contentDiv) {
                this.loadAlertsSampleData(contentDiv);
            } else {
                setTimeout(waitForContentDiv, 500);
            }
        };
        waitForContentDiv();
    }

    loadAlertsSampleData(contentDiv) {
        const alertsData = [
            { id: 'ALT-001', type: 'Speed Violation', vehicle: 'TRK-001', driver: 'John Smith', severity: 'High', time: '5 min ago' },
            { id: 'ALT-002', type: 'Alcohol Test Failed', vehicle: 'TRK-003', driver: 'Mike Wilson', severity: 'Critical', time: '1 hour ago' },
            { id: 'ALT-003', type: 'Route Deviation', vehicle: 'TRK-002', driver: 'Sarah Johnson', severity: 'Medium', time: '2 hours ago' },
            { id: 'ALT-004', type: 'Maintenance Due', vehicle: 'TRK-005', driver: 'David Garcia', severity: 'Low', time: '1 day ago' },
            { id: 'ALT-005', type: 'Fuel Low', vehicle: 'TRK-004', driver: 'Lisa Brown', severity: 'Medium', time: '3 hours ago' }
        ];

        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4><i class="fas fa-exclamation-triangle me-2"></i>Alert Management</h4>
                        <button class="btn-modern btn-outline-modern">
                            <i class="fas fa-filter me-2"></i>Filter Alerts
                        </button>
                    </div>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Alert ID</th>
                                            <th>Type</th>
                                            <th>Vehicle</th>
                                            <th>Driver</th>
                                            <th>Severity</th>
                                            <th>Time</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${alertsData.map(alert => `
                                            <tr>
                                                <td><strong>${alert.id}</strong></td>
                                                <td>${alert.type}</td>
                                                <td>${alert.vehicle}</td>
                                                <td>${alert.driver}</td>
                                                <td><span class="badge ${this.getSeverityBadge(alert.severity)}">${alert.severity}</span></td>
                                                <td>${alert.time}</td>
                                                <td>
                                                    <button class="btn btn-sm btn-outline-success me-1">
                                                        <i class="fas fa-check"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-primary">
                                                        <i class="fas fa-eye"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadReportsData() {
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('reportsContent');
            if (contentDiv) {
                this.loadReportsSampleData(contentDiv);
            } else {
                setTimeout(waitForContentDiv, 500);
            }
        };
        waitForContentDiv();
    }

    loadReportsSampleData(contentDiv) {
        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <h4><i class="fas fa-file-alt me-2"></i>Reports & Analytics</h4>
                    <div class="row">
                        <div class="col-md-4 mb-3">
                            <div class="card-modern text-center">
                                <div class="card-body-modern">
                                    <i class="fas fa-chart-line fa-3x text-primary mb-3"></i>
                                    <h6>Performance Report</h6>
                                    <p class="text-muted">Driver and vehicle performance metrics</p>
                                    <button class="btn-modern btn-outline-modern">Generate</button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="card-modern text-center">
                                <div class="card-body-modern">
                                    <i class="fas fa-shield-alt fa-3x text-success mb-3"></i>
                                    <h6>Safety Report</h6>
                                    <p class="text-muted">Safety incidents and compliance</p>
                                    <button class="btn-modern btn-outline-modern">Generate</button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="card-modern text-center">
                                <div class="card-body-modern">
                                    <i class="fas fa-gas-pump fa-3x text-warning mb-3"></i>
                                    <h6>Fuel Report</h6>
                                    <p class="text-muted">Fuel consumption and efficiency</p>
                                    <button class="btn-modern btn-outline-modern">Generate</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadSettingsData() {
        const waitForContentDiv = () => {
            const contentDiv = document.getElementById('settingsContent');
            if (contentDiv) {
                this.loadSettingsSampleData(contentDiv);
            } else {
                setTimeout(waitForContentDiv, 500);
            }
        };
        waitForContentDiv();
    }

    loadSettingsSampleData(contentDiv) {
        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <h4><i class="fas fa-cog me-2"></i>System Settings</h4>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="card-modern">
                                <div class="card-header-modern">
                                    <h6>General Settings</h6>
                                </div>
                                <div class="card-body-modern">
                                    <div class="form-group mb-3">
                                        <label>System Name</label>
                                        <input type="text" class="form-control" value="Transportation Hub">
                                    </div>
                                    <div class="form-group mb-3">
                                        <label>Time Zone</label>
                                        <select class="form-control">
                                            <option>UTC-5 (Eastern)</option>
                                            <option>UTC-6 (Central)</option>
                                            <option>UTC-7 (Mountain)</option>
                                            <option>UTC-8 (Pacific)</option>
                                        </select>
                                    </div>
                                    <button class="btn-modern btn-primary-modern">Save Changes</button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card-modern">
                                <div class="card-header-modern">
                                    <h6>Alert Settings</h6>
                                </div>
                                <div class="card-body-modern">
                                    <div class="form-check mb-3">
                                        <input class="form-check-input" type="checkbox" checked>
                                        <label class="form-check-label">Speed Limit Alerts</label>
                                    </div>
                                    <div class="form-check mb-3">
                                        <input class="form-check-input" type="checkbox" checked>
                                        <label class="form-check-label">Alcohol Test Alerts</label>
                                    </div>
                                    <div class="form-check mb-3">
                                        <input class="form-check-input" type="checkbox">
                                        <label class="form-check-label">Maintenance Reminders</label>
                                    </div>
                                    <button class="btn-modern btn-primary-modern">Update Settings</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadGenericSampleData(contentDiv, sectionName) {
        contentDiv.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <h4><i class="fas fa-database me-2"></i>${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)} Data</h4>
                    <div class="card-modern">
                        <div class="card-body-modern">
                            <div class="text-center py-4">
                                <i class="fas fa-check-circle fa-4x text-success mb-3"></i>
                                <h5>Sample Data Loaded Successfully!</h5>
                                <p class="text-muted">This section now contains sample data for ${sectionName}.</p>
                                <div class="row mt-4">
                                    <div class="col-md-4">
                                        <div class="stat-item">
                                            <h3 class="text-primary">${Math.floor(Math.random() * 100) + 50}</h3>
                                            <p>Total Records</p>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="stat-item">
                                            <h3 class="text-success">${Math.floor(Math.random() * 20) + 10}</h3>
                                            <p>Active Items</p>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="stat-item">
                                            <h3 class="text-warning">${Math.floor(Math.random() * 5) + 1}</h3>
                                            <p>Pending Actions</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getSeverityBadge(severity) {
        const badges = {
            'Critical': 'bg-danger',
            'High': 'bg-warning text-dark',
            'Medium': 'bg-info',
            'Low': 'bg-secondary'
        };
        return badges[severity] || 'bg-secondary';
    }

    // Map functionality
    initializeVehicleMap() {
        // Check if Leaflet is available
        if (typeof L === 'undefined') {
            console.log('Loading Leaflet map library...');
            this.loadLeafletLibrary().then(() => {
                this.createMap();
            });
        } else {
            this.createMap();
        }
    }

    loadLeafletLibrary() {
        return new Promise((resolve) => {
            // Load Leaflet CSS
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(cssLink);

            // Load Leaflet JS
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.onload = resolve;
            document.head.appendChild(script);
        });
    }

    createMap() {
        const mapContainer = document.getElementById('trackingMap');
        if (!mapContainer) {
            console.error('Map container #trackingMap not found');
            return;
        }

        console.log('Creating Leaflet map on #trackingMap');

        // Initialize map centered on Ahmedabad, India (default location)
        this.map = L.map('trackingMap').setView([23.0225, 72.5714], 13);

        // Add OpenStreetMap tiles
        this.streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        });

        // Add default layer
        this.streetLayer.addTo(this.map);

        // Initialize vehicle markers and data
        this.vehicleMarkers = {};
        this.vehicleData = {};

        // Load real GPS data from API
        this.loadGPSData();

        // Setup map controls
        this.setupMapControls();

        // Start real-time GPS updates via Socket.IO
        this.startGPSTracking();

        this.showToast('Interactive map loaded successfully!', 'success');
    }

    async loadGPSData() {
        try {
            const response = await fetch('/api/gps/all-locations');
            const locations = await response.json();
            
            console.log('Loaded GPS locations:', locations);
            
            if (locations.length === 0) {
                // Show sample data if no real data
                this.showSampleGPSData();
                return;
            }
            
            // Clear existing markers
            Object.values(this.vehicleMarkers).forEach(marker => {
                this.map.removeLayer(marker);
            });
            this.vehicleMarkers = {};
            this.vehicleData = {};
            
            // Add markers for each vehicle
            locations.forEach(vehicle => {
                this.updateVehicleOnMap(vehicle);
            });
            
            // Update vehicle list
            this.updateVehicleList();
            
            // Fit map to show all vehicles
            if (Object.keys(this.vehicleMarkers).length > 0) {
                this.fitMapToVehicles();
            }
            
        } catch (error) {
            console.error('Error loading GPS data:', error);
            this.showSampleGPSData();
        }
    }

    showSampleGPSData() {
        // Sample data for demonstration
        const sampleVehicles = [
            {
                driverId: 'DR001',
                name: 'John Smith',
                latitude: 23.0225,
                longitude: 72.5714,
                speed: 0,
                status: 'LOADING',
                location: 'Warehouse District, Ahmedabad'
            },
            {
                driverId: 'DR002',
                name: 'Sarah Johnson',
                latitude: 23.0325,
                longitude: 72.5814,
                speed: 0,
                status: 'PARKED',
                location: 'Service Center, Ahmedabad'
            },
            {
                driverId: 'DR003',
                name: 'Mike Wilson',
                latitude: 23.0125,
                longitude: 72.5614,
                speed: 45,
                status: 'EN_ROUTE',
                location: 'Highway 8, Ahmedabad'
            }
        ];
        
        sampleVehicles.forEach(vehicle => {
            this.updateVehicleOnMap(vehicle);
        });
        
        this.updateVehicleList();
        
        if (Object.keys(this.vehicleMarkers).length > 0) {
            this.fitMapToVehicles();
        }
    }

    updateVehicleOnMap(vehicle) {
        // Handle both vehicle-based and driver-based data
        const vehicleId = vehicle.vehicleId || vehicle.driverId;
        const driverName = vehicle.driverName || vehicle.name || 'Unknown';
        const { latitude, longitude, speed, status, address, model } = vehicle;
        
        if (!latitude || !longitude) {
            console.log('Skipping vehicle without coordinates:', vehicleId);
            return;
        }
        
        console.log(`Adding marker for ${vehicleId} at ${latitude}, ${longitude}`);
        
        // Store vehicle data
        this.vehicleData[vehicleId] = vehicle;
        
        // Determine marker color based on status
        let color = '#27AE60'; // Green for En Route
        if (status === 'Loading') color = '#F39C12'; // Orange
        else if (status === 'Parked') color = '#95A5A6'; // Gray
        else if (status === 'Maintenance') color = '#E74C3C'; // Red
        
        // Create custom icon
        const icon = L.divIcon({
            className: 'vehicle-marker',
            html: `
                <div style="
                    background: ${color};
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                ">
                    <i class="fas fa-truck" style="font-size: 12px;"></i>
                </div>
            `,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
        
        // Update or create marker
        if (this.vehicleMarkers[vehicleId]) {
            this.vehicleMarkers[vehicleId].setLatLng([latitude, longitude]);
            this.vehicleMarkers[vehicleId].setIcon(icon);
        } else {
            const marker = L.marker([latitude, longitude], { icon })
                .addTo(this.map)
                .bindPopup(`
                    <div style="color: #333; min-width: 200px;">
                        <h6 style="margin: 0 0 8px 0; color: #333;"><strong>${vehicleId}</strong></h6>
                        <p style="margin: 0 0 4px 0; color: #666;"><strong>Model:</strong> ${model || 'N/A'}</p>
                        <p style="margin: 0 0 4px 0; color: #666;"><strong>Driver:</strong> ${driverName}</p>
                        <p style="margin: 0 0 4px 0; color: #666;"><strong>Status:</strong> ${status || 'Unknown'}</p>
                        <p style="margin: 0 0 4px 0; color: #666;"><strong>Speed:</strong> ${speed || 0} km/h</p>
                        <p style="margin: 0 0 4px 0; color: #666;"><strong>Location:</strong> ${address || 'Unknown'}</p>
                        <div style="margin-top: 8px;">
                            <button onclick="window.dashboard.focusVehicle('${vehicleId}')" 
                                    style="background: #667eea; color: white; border: none; padding: 6px 12px; border-radius: 4px; font-size: 12px; cursor: pointer;">
                                <i class="fas fa-crosshairs"></i> Focus
                            </button>
                        </div>
                    </div>
                `);
            
            this.vehicleMarkers[vehicleId] = marker;
        }
    }

    updateVehicleList() {
        const listContainer = document.getElementById('vehicleTrackingList');
        const countBadge = document.getElementById('activeVehiclesCount');
        
        if (!listContainer) {
            console.log('vehicleTrackingList container not found');
            return;
        }
        
        const vehicleCount = Object.keys(this.vehicleData).length;
        
        console.log(`Updating vehicle list with ${vehicleCount} vehicles`);
        
        if (countBadge) {
            countBadge.textContent = `${vehicleCount} Active`;
        }
        
        if (vehicleCount === 0) {
            listContainer.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-map-marker-alt fa-2x mb-2"></i>
                    <p>No GPS data available</p>
                    <small>Waiting for vehicle location data...</small>
                </div>
            `;
            return;
        }
        
        listContainer.innerHTML = Object.values(this.vehicleData).map(vehicle => {
            const vehicleId = vehicle.vehicleId || vehicle.driverId;
            const driverName = vehicle.driverName || vehicle.name || 'Unknown';
            const address = vehicle.address || vehicle.location || 'Unknown Location';
            
            const statusClass = vehicle.status === 'Loading' ? 'warning' : 
                               vehicle.status === 'Parked' ? 'secondary' : 
                               vehicle.status === 'Maintenance' ? 'danger' : 'success';
            
            const progress = vehicle.status === 'Loading' ? '25%' : 
                            vehicle.status === 'Parked' ? '100%' : 
                            vehicle.status === 'Maintenance' ? '0%' : '60%';
            
            const progressWidth = vehicle.status === 'Loading' ? 25 : 
                                 vehicle.status === 'Parked' ? 100 : 
                                 vehicle.status === 'Maintenance' ? 0 : 60;
            
            return `
                <div class="vehicle-item mb-3 p-3" style="background: rgba(255,255,255,0.1); border-radius: 8px; cursor: pointer;" data-vehicle="${vehicleId}">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${vehicleId}</strong>
                            <div class="vehicle-status">
                                <span class="badge bg-${statusClass}">${vehicle.status || 'Active'}</span>
                                <small class="text-muted ms-2">${vehicle.speed || 0} km/h</small>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-outline-primary" onclick="window.dashboard.focusVehicle('${vehicleId}'); event.stopPropagation();">
                            <i class="fas fa-map-marker-alt"></i>
                        </button>
                    </div>
                    <div class="mt-2">
                        <small class="text-muted"><i class="fas fa-user me-1"></i>${driverName}</small>
                    </div>
                    <div class="mt-1">
                        <small class="text-muted"><i class="fas fa-map-marker-alt me-1"></i>${address}</small>
                    </div>
                    <div class="progress mt-2" style="height: 4px;">
                        <div class="progress-bar bg-${statusClass}" style="width: ${progressWidth}%"></div>
                    </div>
                    <small class="text-muted">Route Progress: ${progress}</small>
                </div>
            `;
        }).join('');
        
        // Add click handlers to vehicle items
        document.querySelectorAll('.vehicle-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                const vehicleId = item.getAttribute('data-vehicle');
                this.focusVehicle(vehicleId);
            });
        });
    }

    startGPSTracking() {
        // Listen for real-time GPS updates via Socket.IO
        if (this.socket) {
            this.socket.on('gps-update', (data) => {
                console.log('Real-time GPS update:', data);
                this.updateVehicleOnMap(data);
                this.updateVehicleList();
            });
        }
        
        // Refresh GPS data every 10 seconds
        setInterval(() => {
            this.loadGPSData();
        }, 10000);
    }

    setupMapControls() {
        // Refresh map button (from HTML)
        const refreshMapBtn = document.getElementById('refreshMapBtn');
        if (refreshMapBtn) {
            refreshMapBtn.addEventListener('click', () => {
                this.showToast('Refreshing GPS data...', 'info');
                this.loadGPSData();
            });
        }
        
        // Center map button
        const centerBtn = document.getElementById('centerMapBtn');
        if (centerBtn) {
            centerBtn.addEventListener('click', () => {
                this.map.setView([23.0225, 72.5714], 13);
                this.showToast('Map centered', 'info');
            });
        }

        // Track all vehicles button
        const trackAllBtn = document.getElementById('trackAllBtn');
        if (trackAllBtn) {
            trackAllBtn.addEventListener('click', () => {
                this.fitMapToVehicles();
            });
        }

        // Refresh locations button
        const refreshBtn = document.getElementById('refreshLocationBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.showToast('Refreshing GPS data...', 'info');
                this.loadGPSData();
            });
        }
    }

    focusVehicle(vehicleId) {
        const vehicle = this.vehicleData[vehicleId];
        if (!vehicle || !this.map) return;

        // Center map on vehicle
        this.map.setView([vehicle.latitude, vehicle.longitude], 16);
        
        // Open popup
        if (this.vehicleMarkers[vehicleId]) {
            this.vehicleMarkers[vehicleId].openPopup();
        }

        // Highlight vehicle in list
        document.querySelectorAll('.vehicle-item').forEach(item => {
            item.style.background = 'rgba(255,255,255,0.1)';
        });
        
        const targetItem = document.querySelector(`[data-vehicle="${vehicleId}"]`);
        if (targetItem) {
            targetItem.style.background = 'rgba(102, 126, 234, 0.3)';
            setTimeout(() => {
                targetItem.style.background = 'rgba(255,255,255,0.1)';
            }, 2000);
        }

        this.showToast(`Focused on ${vehicleId}`, 'info');
    }

    fitMapToVehicles() {
        if (!this.map || Object.keys(this.vehicleMarkers).length === 0) {
            this.showToast('No vehicles to track', 'warning');
            return;
        }

        const group = new L.featureGroup(Object.values(this.vehicleMarkers));
        this.map.fitBounds(group.getBounds().pad(0.1));
        this.showToast('Showing all vehicles', 'info');
    }
}

// Global functions for onclick handlers
function showSection(sectionName) {
    if (window.dashboard) {
        window.dashboard.showSection(sectionName);
    }
}

function toggleSidebar() {
    if (window.dashboard) {
        window.dashboard.toggleSidebar();
    }
}

function closeSidebar() {
    if (window.dashboard) {
        window.dashboard.closeSidebar();
    }
}

function refreshDashboard() {
    if (window.dashboard) {
        window.dashboard.refreshDashboard();
    }
}

function runPythonAnalytics() {
    if (window.dashboard) {
        window.dashboard.runPythonAnalytics();
    }
}

function logout() {
    if (window.dashboard) {
        window.dashboard.logout();
    }
}

function loadSampleData(sectionName) {
    if (window.dashboard) {
        window.dashboard.loadSampleDataForSection(sectionName);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new ModernDashboard();
});

// Handle window resize
window.addEventListener('resize', function() {
    if (window.innerWidth > 992) {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobileOverlay');
        if (sidebar) sidebar.classList.remove('show');
        if (overlay) overlay.style.display = 'none';
    }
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
    
    .flex-grow-1 { flex-grow: 1; }
    .fw-bold { font-weight: bold; }
`;
document.head.appendChild(style);