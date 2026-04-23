import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from './models/Admin.js';

dotenv.config();

async function checkAdmins() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const admins = await Admin.find({});
    console.log('\n=== Admin Accounts in Database ===');
    console.log('Total admins:', admins.length);
    
    admins.forEach((admin, index) => {
      console.log(`\n${index + 1}. Admin:`);
      console.log('   admin_id:', admin.admin_id);
      console.log('   name:', admin.name);
      console.log('   username:', admin.username);
      console.log('   role:', admin.role);
      console.log('   department:', admin.department);
      console.log('   is_active:', admin.is_active);
      console.log('   email:', admin.email || 'N/A');
    });

    // Test password for admin account
    console.log('\n=== Testing Password for admin account ===');
    const adminAccount = await Admin.findOne({ username: 'admin' }).select('+password');
    if (adminAccount) {
      console.log('Admin found:', adminAccount.username);
      console.log('Has password field:', !!adminAccount.password);
      console.log('Password hash (first 20 chars):', adminAccount.password?.substring(0, 20));
      
      // Test the password
      const testPassword = 'admin123';
      const isValid = await adminAccount.comparePassword(testPassword);
      console.log(`Password '${testPassword}' is valid:`, isValid);
    } else {
      console.log('Admin account not found!');
    }

    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkAdmins();
