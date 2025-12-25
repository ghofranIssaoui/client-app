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
      
      // Reset password to "password"
      const newPassword = 'password';
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      user.password = hashedPassword;
      await user.save();
      
      console.log('Password reset successfully!');
      console.log('New password is: "password"');
      console.log('User can now login with email: mouhamdmhamdy@gmail.com and password: password');
    } else {
      console.log('User not found');
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
