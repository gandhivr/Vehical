// Real-time Notification System

class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.maxNotifications = 5;
        this.init();
    }

    init() {
        this.createNotificationContainer();
        this.setupSocketListeners();
        this.loadRecentNotifications();
    }

    createNotificationContainer() {
        if (document.getElementById('notificationContainer')) return;

        const container = document.createElement('div');
        container.id = 'notificationContainer';
        container.className = 'notification-container';
        container.innerHTML = `
            <style>
                .notification-container {
                    position: fixed;
                    top: 80px;
                    right: 20px;
                    z-index: 9999;
                    max-width: 400px;
                }
                
                .notification {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(20px);
                    border-radius: 12px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                    margin-bottom: 10px;
                    padding: 16px;
                    border-left: 4px solid;
                    animation: slideIn 0.3s ease-out;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .notification:hover {
                    transform: translateX(-5px);
                    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
                }
                
                .notification.success { border-left-color: #28a745; }
                .notification.warning { border-left-color: #ffc107; }
                .notification.danger { border-left-color: #dc3545; }
                .notification.info { border-left-color: #17a2b8; }
                
                .notification-header {
                    display: flex;
                    justify-content: between;
                    align-items: center;
                    margin-bottom: 8px;
                }
                
                .notification-title {
                    font-weight: 600;
                    font-size: 14px;
                    margin: 0;
                    flex-grow: 1;
                }
                
                .notification-time {
                    font-size: 12px;
                    color: #6c757d;
                    margin-left: 10px;
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 16px;
                    color: #6c757d;
                    cursor: pointer;
                    padding: 0;
                    margin-left: 10px;
                }
                
                .notification-message {
                    font-size: 13px;
                    color: #495057;
                    margin: 0;
                    line-height: 1.4;
                }
                
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            </style>
        `;
        
        document.body.appendChild(container);
    }

    setupSocketListeners() {
        if (typeof io !== 'undefined' && window.socket) {
            window.socket.on('newAlert', (alert) => {
                this.showNotification({
                    title: 'New Alert',
                    message: alert.message,
                    type: this.getAlertTypeClass(alert.severity),
                    data: alert
                });
            });

            window.socket.on('driverStatusUpdate', (data) => {
                this.showNotification({
                    title: 'Driver Status Update',
                    message: `${data.driverName} status changed to ${data.status}`,
                    type: this.getStatusTypeClass(data.status),
                    data: data
                });
            });

            window.socket.on('vehicleUpdate', (data) => {
                this.showNotification({
                    title: 'Vehicle Update',
                    message: `Vehicle ${data.vehicleId} ${data.action}`,
                    type: 'info',
                    data: data
                });
            });
        }
    }

    showNotification({ title, message, type = 'info', duration = 5000, data = null }) {
        const notification = {
            id: Date.now(),
            title,
            message,
            type,
            timestamp: new Date(),
            data
        };

        this.notifications.unshift(notification);
        
        // Limit notifications
        if (this.notifications.length > this.maxNotifications) {
            this.notifications = this.notifications.slice(0, this.maxNotifications);
        }

        this.renderNotification(notification);

        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, duration);
        }

        // Play notification sound
        this.playNotificationSound(type);
    }

    renderNotification(notification) {
        const container = document.getElementById('notificationContainer');
        if (!container) return;

        const notificationEl = document.createElement('div');
        notificationEl.className = `notification ${notification.type}`;
        notificationEl.dataset.id = notification.id;
        
        notificationEl.innerHTML = `
            <div class="notification-header">
                <h6 class="notification-title">${notification.title}</h6>
                <span class="notification-time">${this.formatTime(notification.timestamp)}</span>
                <button class="notification-close" onclick="window.notificationSystem.removeNotification(${notification.id})">
                    ×
                </button>
            </div>
            <p class="notification-message">${notification.message}</p>
        `;

        // Add click handler for notification actions
        notificationEl.addEventListener('click', (e) => {
            if (e.target.classList.contains('notification-close')) return;
            this.handleNotificationClick(notification);
        });

        container.insertBefore(notificationEl, container.firstChild);
    }

    removeNotification(id) {
        const notificationEl = document.querySelector(`[data-id="${id}"]`);
        if (notificationEl) {
            notificationEl.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (notificationEl.parentNode) {
                    notificationEl.parentNode.removeChild(notificationEl);
                }
            }, 300);
        }

        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    handleNotificationClick(notification) {
        // Handle different notification types
        switch (notification.title) {
            case 'New Alert':
                if (typeof showSection === 'function') {
                    showSection('alerts');
                }
                break;
            case 'Driver Status Update':
                if (typeof showSection === 'function') {
                    showSection('drivers');
                }
                break;
            case 'Vehicle Update':
                if (typeof showSection === 'function') {
                    showSection('vehicles');
                }
                break;
        }
        
        this.removeNotification(notification.id);
    }

    getAlertTypeClass(severity) {
        switch (severity) {
            case 'CRITICAL': return 'danger';
            case 'HIGH': return 'danger';
            case 'MEDIUM': return 'warning';
            case 'LOW': return 'info';
            default: return 'info';
        }
    }

    getStatusTypeClass(status) {
        switch (status) {
            case 'SAFE': return 'success';
            case 'WARNING': return 'warning';
            case 'DRUNK': return 'danger';
            case 'FIRED': return 'danger';
            default: return 'info';
        }
    }

    formatTime(timestamp) {
        return timestamp.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    playNotificationSound(type) {
        // Create audio context for notification sounds
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Different frequencies for different notification types
            const frequencies = {
                success: 800,
                info: 600,
                warning: 400,
                danger: 300
            };
            
            oscillator.frequency.setValueAtTime(frequencies[type] || 600, audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            // Fallback: no sound if audio context fails
            console.log('Notification sound not available');
        }
    }

    loadRecentNotifications() {
        // Show welcome notification
        setTimeout(() => {
            this.showNotification({
                title: 'System Ready',
                message: 'IoT Driver Management System is online and monitoring',
                type: 'success',
                duration: 3000
            });
        }, 1000);
    }

    clearAllNotifications() {
        this.notifications.forEach(notification => {
            this.removeNotification(notification.id);
        });
    }
}

// Initialize notification system
document.addEventListener('DOMContentLoaded', () => {
    window.notificationSystem = new NotificationSystem();
});