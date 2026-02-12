// System Status Monitor for IoT Driver Management

class SystemMonitor {
    constructor() {
        this.isOnline = navigator.onLine;
        this.lastHeartbeat = Date.now();
        this.connectionStatus = 'connected';
        this.systemHealth = 'good';
        this.init();
    }

    init() {
        this.createStatusIndicator();
        this.setupEventListeners();
        this.startHeartbeat();
        this.monitorPerformance();
    }

    createStatusIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'systemStatusIndicator';
        indicator.innerHTML = `
            <style>
                #systemStatusIndicator {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 9998;
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(20px);
                    border-radius: 12px;
                    padding: 12px 16px;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    font-size: 12px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    min-width: 120px;
                }
                
                #systemStatusIndicator:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
                }
                
                .status-dot {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    margin-right: 8px;
                    animation: pulse 2s infinite;
                }
                
                .status-dot.online { background-color: #28a745; }
                .status-dot.offline { background-color: #dc3545; }
                .status-dot.warning { background-color: #ffc107; }
                
                .status-text {
                    color: #495057;
                }
                
                .status-details {
                    display: none;
                    margin-top: 8px;
                    padding-top: 8px;
                    border-top: 1px solid rgba(0, 0, 0, 0.1);
                    font-size: 11px;
                    color: #6c757d;
                }
                
                #systemStatusIndicator.expanded .status-details {
                    display: block;
                }
                
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
                
                @media (max-width: 768px) {
                    #systemStatusIndicator {
                        bottom: 10px;
                        right: 10px;
                        font-size: 11px;
                        padding: 8px 12px;
                        min-width: 100px;
                    }
                }
            </style>
            <div class="status-main">
                <span class="status-dot online"></span>
                <span class="status-text">System Online</span>
            </div>
            <div class="status-details">
                <div>Connection: <span id="connectionStatus">Good</span></div>
                <div>Latency: <span id="latencyStatus">--ms</span></div>
                <div>Health: <span id="healthStatus">Good</span></div>
                <div>Uptime: <span id="uptimeStatus">--</span></div>
            </div>
        `;
        
        indicator.addEventListener('click', () => {
            indicator.classList.toggle('expanded');
        });
        
        document.body.appendChild(indicator);
    }

    setupEventListeners() {
        // Network status
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateStatus('online', 'System Online');
            this.showSystemNotification('Connection restored', 'success');
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateStatus('offline', 'System Offline');
            this.showSystemNotification('Connection lost', 'danger');
        });

        // Page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.checkSystemHealth();
            }
        });

        // Socket connection monitoring
        if (typeof io !== 'undefined' && window.socket) {
            window.socket.on('connect', () => {
                this.connectionStatus = 'connected';
                this.updateConnectionStatus();
            });

            window.socket.on('disconnect', () => {
                this.connectionStatus = 'disconnected';
                this.updateConnectionStatus();
            });

            window.socket.on('connect_error', () => {
                this.connectionStatus = 'error';
                this.updateConnectionStatus();
            });
        }
    }

    startHeartbeat() {
        setInterval(() => {
            this.performHeartbeat();
        }, 30000); // Every 30 seconds

        // Initial heartbeat
        setTimeout(() => this.performHeartbeat(), 2000);
    }

    async performHeartbeat() {
        const startTime = Date.now();
        
        try {
            const response = await fetch('/api/dashboard', {
                method: 'GET',
                cache: 'no-cache'
            });
            
            const latency = Date.now() - startTime;
            this.updateLatency(latency);
            
            if (response.ok) {
                this.lastHeartbeat = Date.now();
                this.systemHealth = latency > 2000 ? 'slow' : 'good';
            } else {
                this.systemHealth = 'warning';
            }
        } catch (error) {
            console.warn('Heartbeat failed:', error);
            this.systemHealth = 'error';
            this.updateStatus('warning', 'Connection Issues');
        }
        
        this.updateHealthStatus();
        this.updateUptime();
    }

    updateStatus(type, text) {
        const dot = document.querySelector('.status-dot');
        const statusText = document.querySelector('.status-text');
        
        if (dot && statusText) {
            dot.className = `status-dot ${type}`;
            statusText.textContent = text;
        }
    }

    updateConnectionStatus() {
        const element = document.getElementById('connectionStatus');
        if (element) {
            const statusMap = {
                'connected': 'Good',
                'disconnected': 'Disconnected',
                'error': 'Error'
            };
            element.textContent = statusMap[this.connectionStatus] || 'Unknown';
        }
    }

    updateLatency(latency) {
        const element = document.getElementById('latencyStatus');
        if (element) {
            element.textContent = `${latency}ms`;
            
            // Color code based on latency
            if (latency < 500) {
                element.style.color = '#28a745';
            } else if (latency < 1000) {
                element.style.color = '#ffc107';
            } else {
                element.style.color = '#dc3545';
            }
        }
    }

    updateHealthStatus() {
        const element = document.getElementById('healthStatus');
        if (element) {
            const healthMap = {
                'good': 'Good',
                'slow': 'Slow',
                'warning': 'Warning',
                'error': 'Error'
            };
            element.textContent = healthMap[this.systemHealth] || 'Unknown';
            
            // Color code based on health
            const colorMap = {
                'good': '#28a745',
                'slow': '#ffc107',
                'warning': '#fd7e14',
                'error': '#dc3545'
            };
            element.style.color = colorMap[this.systemHealth] || '#6c757d';
        }
    }

    updateUptime() {
        const element = document.getElementById('uptimeStatus');
        if (element) {
            const uptime = Date.now() - (window.systemStartTime || Date.now());
            const minutes = Math.floor(uptime / 60000);
            const hours = Math.floor(minutes / 60);
            
            if (hours > 0) {
                element.textContent = `${hours}h ${minutes % 60}m`;
            } else {
                element.textContent = `${minutes}m`;
            }
        }
    }

    monitorPerformance() {
        // Monitor page load performance
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    if (perfData) {
                        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                        console.log(`Page load time: ${loadTime}ms`);
                        
                        if (loadTime > 3000) {
                            this.showSystemNotification('Slow page load detected', 'warning');
                        }
                    }
                }, 1000);
            });
        }

        // Monitor memory usage (if available)
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                const usedPercent = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
                
                if (usedPercent > 80) {
                    this.showSystemNotification('High memory usage detected', 'warning');
                }
            }, 60000); // Check every minute
        }
    }

    checkSystemHealth() {
        // Check if system is responsive
        const timeSinceLastHeartbeat = Date.now() - this.lastHeartbeat;
        
        if (timeSinceLastHeartbeat > 120000) { // 2 minutes
            this.systemHealth = 'warning';
            this.updateStatus('warning', 'System Unresponsive');
            this.updateHealthStatus();
        }
    }

    showSystemNotification(message, type) {
        if (window.notificationSystem) {
            window.notificationSystem.showNotification({
                title: 'System Status',
                message: message,
                type: type,
                duration: 3000
            });
        }
    }

    getSystemInfo() {
        return {
            online: this.isOnline,
            connectionStatus: this.connectionStatus,
            systemHealth: this.systemHealth,
            lastHeartbeat: this.lastHeartbeat,
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            cookieEnabled: navigator.cookieEnabled,
            onLine: navigator.onLine
        };
    }
}

// Initialize system monitor
document.addEventListener('DOMContentLoaded', () => {
    window.systemStartTime = Date.now();
    window.systemMonitor = new SystemMonitor();
});