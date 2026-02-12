// Add route assignment methods to admin dashboard
const fs = require('fs');

console.log('🔧 Adding Route Assignment to Admin Dashboard\n');

const jsFile = 'public/js/modern-dashboard.js';
let content = fs.readFileSync(jsFile, 'utf8');

// Find the location to insert (before the closing brace of the class, after showToast method)
const insertMarker = '    viewDriver(driverId) {';

if (!content.includes(insertMarker)) {
    console.log('❌ Could not find insertion point');
    process.exit(1);
}

const methodsToAdd = `
    assignRouteToDriver(driverId, driverName) {
        const modalHtml = \`
            <div class="modal fade" id="assignRouteModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-route me-2"></i>
                                Assign Route to \${driverName}
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Destination Name</label>
                                <input type="text" class="form-control" id="routeDestName" placeholder="e.g., Warehouse A">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Destination Address</label>
                                <input type="text" class="form-control" id="routeDestAddress" placeholder="Enter address">
                                <button class="btn btn-sm btn-outline-primary mt-2" onclick="dashboard.searchRouteDestination()">
                                    <i class="fas fa-search me-1"></i>Search
                                </button>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Latitude</label>
                                <input type="number" step="0.000001" class="form-control" id="routeDestLat" placeholder="23.0225">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Longitude</label>
                                <input type="number" step="0.000001" class="form-control" id="routeDestLng" placeholder="72.5714">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Notes</label>
                                <textarea class="form-control" id="routeNotes" rows="2"></textarea>
                            </div>
                            <div id="routeSearchResults"></div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="dashboard.confirmRouteAssignment('\${driverId}', '\${driverName}')">
                                <i class="fas fa-paper-plane me-1"></i>Assign Route
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        \`;
        
        const existingModal = document.getElementById('assignRouteModal');
        if (existingModal) existingModal.remove();
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const modal = new bootstrap.Modal(document.getElementById('assignRouteModal'));
        modal.show();
    }

    async searchRouteDestination() {
        const query = document.getElementById('routeDestAddress').value.trim();
        
        if (!query) {
            this.showToast('Enter an address to search', 'warning');
            return;
        }
        
        try {
            const response = await fetch(
                \`https://nominatim.openstreetmap.org/search?format=json&q=\${encodeURIComponent(query)}&limit=5\`
            );
            const results = await response.json();
            
            if (results.length === 0) {
                this.showToast('No results found', 'warning');
                return;
            }
            
            const container = document.getElementById('routeSearchResults');
            container.innerHTML = '<div class="list-group mt-2">' + results.map((result, index) => \`
                <a href="#" class="list-group-item list-group-item-action" onclick="dashboard.selectRouteDestination(\${index}); return false;">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">\${result.display_name.split(',')[0]}</h6>
                        <small><i class="fas fa-check"></i></small>
                    </div>
                    <small class="text-muted">\${result.display_name}</small>
                </a>
            \`).join('') + '</div>';
            
            this.routeSearchResults = results;
            
        } catch (error) {
            console.error('Search error:', error);
            this.showToast('Search failed', 'error');
        }
    }

    selectRouteDestination(index) {
        const result = this.routeSearchResults[index];
        
        document.getElementById('routeDestName').value = result.display_name.split(',')[0];
        document.getElementById('routeDestAddress').value = result.display_name;
        document.getElementById('routeDestLat').value = result.lat;
        document.getElementById('routeDestLng').value = result.lon;
        
        document.getElementById('routeSearchResults').innerHTML = '';
        
        this.showToast('Destination selected', 'success');
    }

    async confirmRouteAssignment(driverId, driverName) {
        const name = document.getElementById('routeDestName').value.trim();
        const address = document.getElementById('routeDestAddress').value.trim();
        const lat = parseFloat(document.getElementById('routeDestLat').value);
        const lng = parseFloat(document.getElementById('routeDestLng').value);
        const notes = document.getElementById('routeNotes').value.trim();
        
        if (!name || !lat || !lng) {
            this.showToast('Please fill in all required fields', 'warning');
            return;
        }
        
        try {
            const response = await fetch('/api/routes/assign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    driverId: driverId,
                    driverName: driverName,
                    destination: {
                        name: name,
                        address: address,
                        latitude: lat,
                        longitude: lng
                    },
                    assignedBy: localStorage.getItem('username') || 'Admin',
                    notes: notes
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showToast(\`Route assigned to \${driverName}!\`, 'success');
                
                const modal = bootstrap.Modal.getInstance(document.getElementById('assignRouteModal'));
                modal.hide();
            } else {
                this.showToast('Failed to assign route', 'error');
            }
            
        } catch (error) {
            console.error('Route assignment error:', error);
            this.showToast('Error assigning route', 'error');
        }
    }

`;

// Insert before viewDriver method
content = content.replace(insertMarker, methodsToAdd + insertMarker);

// Write back
fs.writeFileSync(jsFile, content, 'utf8');

console.log('✅ Route assignment methods added!');
console.log('\n📝 Methods added:');
console.log('   - assignRouteToDriver()');
console.log('   - searchRouteDestination()');
console.log('   - selectRouteDestination()');
console.log('   - confirmRouteAssignment()');
console.log('\n🎉 Admin can now assign routes to drivers!');
