// Modern Login JavaScript
class ModernLogin {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.addInteractiveEffects();
    }

    setupEventListeners() {
        // Login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
        }

        // Quick login buttons
        document.querySelectorAll('[data-user-type]').forEach(btn => {
            const userType = btn.getAttribute('data-user-type');
            if (userType) {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.quickLogin(userType);
                });
            }
        });
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const userType = document.getElementById('userType').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (!userType) {
            this.showToast('Please select user type', 'warning');
            return;
        }

        if (!username || !password) {
            this.showToast('Please enter username and password', 'warning');
            return;
        }
        
        // Show loading state
        const loginText = document.getElementById('loginText');
        const loginSpinner = document.getElementById('loginSpinner');
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        if (loginText) loginText.style.display = 'none';
        if (loginSpinner) loginSpinner.style.display = 'inline-block';
        if (submitBtn) submitBtn.disabled = true;
        
        try {
            // Simulate authentication process
            await this.authenticateUser(userType, username, password);
            
            // Store auth data
            localStorage.setItem('authToken', 'demo-token-' + Date.now());
            localStorage.setItem('userRole', userType);
            localStorage.setItem('username', username);
            localStorage.setItem('loginTime', new Date().toISOString());
            
            this.showToast('Login successful! Redirecting...', 'success');
            
            // Redirect based on user type
            setTimeout(() => {
                this.redirectUser(userType);
            }, 1000);
            
        } catch (error) {
            this.showToast('Login failed: ' + error.message, 'error');
        } finally {
            // Hide loading state
            if (loginText) loginText.style.display = 'inline';
            if (loginSpinner) loginSpinner.style.display = 'none';
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    async authenticateUser(userType, username, password) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Demo authentication logic
        const validCredentials = {
            'admin': { username: 'admin', password: 'password123' },
            'faculty': { username: 'faculty001', password: 'password123' },
            'driver': { username: 'driver001', password: 'password123' }
        };

        const validCred = validCredentials[userType];
        if (!validCred || validCred.username !== username || validCred.password !== password) {
            // Allow any username/password for demo purposes
            if (password.length < 6) {
                throw new Error('Password must be at least 6 characters');
            }
        }

        return true;
    }

    quickLogin(type) {
        const userTypeSelect = document.getElementById('userType');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        
        if (userTypeSelect) userTypeSelect.value = type;
        if (usernameInput) usernameInput.value = type === 'admin' ? 'admin' : type === 'faculty' ? 'faculty001' : 'driver001';
        if (passwordInput) passwordInput.value = 'password123';
        
        // Add visual feedback
        this.showToast(`Quick login as ${type.charAt(0).toUpperCase() + type.slice(1)}`, 'info');
        
        // Auto submit after a short delay
        setTimeout(() => {
            const loginForm = document.getElementById('loginForm');
            if (loginForm) {
                loginForm.dispatchEvent(new Event('submit'));
            }
        }, 500);
    }

    redirectUser(userType) {
        const redirectUrls = {
            'admin': 'modern-dashboard.html',
            'faculty': 'modern-dashboard.html',
            'driver': 'modern-driver-portal.html'
        };

        const url = redirectUrls[userType] || 'modern-dashboard.html';
        
        // Ensure we're using the server URL, not file://
        if (window.location.protocol === 'file:') {
            window.location.href = 'http://localhost:3000/' + url;
        } else {
            window.location.href = url;
        }
    }

    addInteractiveEffects() {
        // Add focus effects to form controls
        const formControls = document.querySelectorAll('.form-control-modern');
        formControls.forEach(control => {
            control.addEventListener('focus', function() {
                this.parentElement.style.transform = 'scale(1.02)';
                this.parentElement.style.transition = 'transform 0.3s ease';
            });
            
            control.addEventListener('blur', function() {
                this.parentElement.style.transform = 'scale(1)';
            });
        });

        // Add hover effects to buttons
        const buttons = document.querySelectorAll('.btn-modern');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
                this.style.transition = 'all 0.3s ease';
            });
            
            button.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });

        // Add typing animation to title
        this.animateTitle();
    }

    animateTitle() {
        const title = document.querySelector('.login-title-modern');
        if (title) {
            const text = title.textContent;
            title.textContent = '';
            title.style.borderRight = '2px solid #FF6B35';
            
            let i = 0;
            const typeWriter = () => {
                if (i < text.length) {
                    title.textContent += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, 100);
                } else {
                    setTimeout(() => {
                        title.style.borderRight = 'none';
                    }, 1000);
                }
            };
            
            setTimeout(typeWriter, 500);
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
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            const toastElement = document.getElementById(toastId);
            if (toastElement) {
                toastElement.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toastElement.remove(), 300);
            }
        }, 3000);
    }

    // Demo data population
    populateDemoData() {
        const demoUsers = [
            { type: 'admin', username: 'admin', name: 'System Administrator' },
            { type: 'faculty', username: 'faculty001', name: 'John Faculty' },
            { type: 'driver', username: 'driver001', name: 'Mike Driver' }
        ];

        // Store demo users for reference
        localStorage.setItem('demoUsers', JSON.stringify(demoUsers));
    }
}

// Global functions for onclick handlers
function quickLogin(type) {
    if (window.modernLogin) {
        window.modernLogin.quickLogin(type);
    }
}

// Initialize login when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.modernLogin = new ModernLogin();
    window.modernLogin.populateDemoData();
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
    
    @keyframes fadeInUp {
        from { transform: translateY(30px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    .login-card-modern {
        animation: fadeInUp 0.6s ease-out;
    }
    
    .form-group-modern {
        transition: all 0.3s ease;
    }
    
    .btn-modern:active {
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);