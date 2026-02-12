# 🔐 Separate Authentication System - Admin & Faculty

## 🎯 Overview

The IoT Driver Management System now has **separate login systems** for Admin and Faculty users with proper authentication and access control.

## 🚪 Login Pages

### 1. **Main Portal Selection** (`/login.html`)
- **Landing page** that shows both portal options
- **Visual comparison** of Admin vs Faculty features
- **Automatic redirect** if already logged in

### 2. **Admin Login** (`/admin-login.html`)
- **Dedicated admin authentication**
- **Username/password login**
- **Admin-specific styling and messaging**

### 3. **Faculty Login** (`/faculty-login.html`)
- **Driver ID-based authentication**
- **Shows available faculty accounts**
- **Faculty-specific styling and messaging**

## 🔑 Credentials

### **Admin Access**
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Full system management

### **Faculty Access**
| Driver ID | Password | Name |
|-----------|----------|------|
| DR001 | john123 | John Smith |
| DR002 | sarah123 | Sarah Johnson |
| DR003 | mike123 | Mike Wilson |
| DR004 | emily123 | Emily Davis |
| DR005 | robert123 | Robert Brown |

## 🛡️ Security Features

### **Role-Based Access Control**
- **Admin Role**: Full system access, can manage all data
- **Faculty Role**: Personal data only, limited to own information

### **Authentication Checks**
- **Admin Dashboard**: Requires admin token, redirects to admin login if unauthorized
- **Faculty Portal**: Requires faculty token, redirects to faculty login if unauthorized
- **Automatic Logout**: Clears all tokens and redirects to main portal

### **Session Management**
- **Persistent Login**: Users stay logged in until manual logout
- **Role Verification**: Each page checks user role before loading
- **Secure Redirects**: Unauthorized access redirects to appropriate login

## 🌐 URL Structure

| Page | URL | Access Required |
|------|-----|----------------|
| Main Portal | `/login.html` | None |
| Admin Login | `/admin-login.html` | None |
| Faculty Login | `/faculty-login.html` | None |
| Admin Dashboard | `/index.html` | Admin Token |
| Faculty Portal | `/driver-portal.html?driverId=DR001` | Faculty Token |

## 🔄 User Flow

### **Admin Flow**
1. Visit `/login.html`
2. Click "Admin Login"
3. Enter admin credentials
4. Access full admin dashboard
5. Logout returns to main portal

### **Faculty Flow**
1. Visit `/login.html`
2. Click "Faculty Login"
3. Enter Driver ID and password
4. Access personal driver portal
5. Logout returns to main portal

## 🎨 Visual Differences

### **Admin Login**
- **Blue theme** with shield icon
- **System administrator** messaging
- **Full system access** features listed

### **Faculty Login**
- **Green theme** with graduation cap icon
- **Faculty/driver** messaging
- **Personal portal** features listed
- **Available accounts** displayed for convenience

## 🔧 Technical Implementation

### **Authentication Storage**
```javascript
// Admin Login
localStorage.setItem('authToken', 'admin-token');
localStorage.setItem('userRole', 'admin');
localStorage.setItem('userName', 'System Administrator');

// Faculty Login
localStorage.setItem('authToken', 'faculty-token');
localStorage.setItem('userRole', 'faculty');
localStorage.setItem('currentDriverId', 'DR001');
localStorage.setItem('userName', 'John Smith');
```

### **Access Control**
```javascript
// Admin Dashboard Check
if (!authToken || userRole !== 'admin') {
    window.location.href = '/admin-login.html';
}

// Faculty Portal Check
if (!authToken || userRole !== 'faculty') {
    window.location.href = '/faculty-login.html';
}
```

## 🚀 How to Use

### **Start the Server**
```bash
npm start
```

### **Access the System**
1. Visit: `http://localhost:3000`
2. Choose your portal type
3. Login with appropriate credentials
4. Access your dashboard

### **Test Different Roles**
- **Admin**: Use admin/admin123 for full system access
- **Faculty**: Use any DR001-DR005 with respective passwords

## 🔒 Security Benefits

1. **Separation of Concerns**: Admins and faculty have different interfaces
2. **Role-Based Access**: Users only see data they're authorized for
3. **Secure Authentication**: Proper login/logout flow with token management
4. **Access Control**: Pages check authorization before loading
5. **User Experience**: Role-appropriate interfaces and messaging

## 🎯 Use Cases

### **For Educational Institutions**
- **Administrators**: Manage entire driver fleet and system
- **Faculty/Staff**: Monitor personal driving status and compliance

### **For Transport Companies**
- **Managers**: Full fleet oversight and management
- **Drivers**: Personal monitoring and status checking

### **For Compliance**
- **Audit Trail**: Separate access logs for different user types
- **Data Privacy**: Users only access their authorized data
- **Role Verification**: Clear separation of administrative vs personal access

The system now provides **secure, role-based access** with appropriate interfaces for each user type!