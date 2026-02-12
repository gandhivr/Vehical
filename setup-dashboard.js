const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Setting up IoT Driver Management Dashboard...\n');

// Function to run a script
function runScript(scriptName, description) {
  return new Promise((resolve, reject) => {
    console.log(`📊 ${description}...`);
    
    const child = spawn('node', [scriptName], {
      stdio: 'inherit',
      cwd: process.cwd()
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`✅ ${description} completed successfully!\n`);
        resolve();
      } else {
        console.log(`❌ ${description} failed with code ${code}\n`);
        reject(new Error(`Script failed with code ${code}`));
      }
    });
    
    child.on('error', (error) => {
      console.log(`❌ Error running ${scriptName}:`, error.message);
      reject(error);
    });
  });
}

async function setupDashboard() {
  try {
    // Populate dashboard data
    await runScript('populate-dashboard-data.js', 'Populating dashboard with sample data');
    
    console.log('🎉 Dashboard setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Start the server: npm start (or npm run dev for development)');
    console.log('2. Open your browser to: http://localhost:3000');
    console.log('3. The dashboard should now show populated data with:');
    console.log('   - 4 Active drivers with real-time vitals');
    console.log('   - 5 Vehicles with sensor data');
    console.log('   - Recent alcohol test records');
    console.log('   - Alert notifications');
    console.log('   - Charts showing 24-hour data');
    console.log('\n🔧 If you see empty sections:');
    console.log('   - Make sure MongoDB is running');
    console.log('   - Check browser console for errors');
    console.log('   - Verify server logs for API errors');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure MongoDB is running on localhost:27017');
    console.log('2. Check if Node.js is properly installed');
    console.log('3. Run: npm install (to install dependencies)');
    console.log('4. Try running manually: node populate-dashboard-data.js');
  }
}

setupDashboard();
