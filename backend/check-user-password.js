const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/client-management')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Import User model
    const User = require('./dist/models/User.js').default;
    
    const user = await User.findOne({ email: 'mouhamdmhamdy@gmail.com' });
    if (user) {
      console.log('User found:', user.username);
      console.log('Email:', user.email);
      console.log('Role:', user.role);
      console.log('Active:', user.isActive);
      console.log('Stored password hash:', user.password.substring(0, 50) + '...');
      
      // Test with common passwords
      const testPasswords = ['password', '123456', 'mouhamd', 'admin', 'mouhamdmhamdy'];
      console.log('\nTesting common passwords:');
      for (const pwd of testPasswords) {
        const isValid = await bcrypt.compare(pwd, user.password);
        console.log(`Password '${pwd}' valid: ${isValid}`);
      }
      
      // If you want to reset the password to 'password'
      const newPassword = 'password';
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      console.log('\nNew password hash for "password":', hashedPassword);
      
    } else {
      console.log('User not found');
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
