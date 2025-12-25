const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/client-management')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Import User model
    const User = require('./dist/models/User.js').default;
    
    const users = await User.find({});
    console.log(`Found ${users.length} users:`);
    users.forEach(user => {
      console.log(`- ${user.username} (${user.email}) - Role: ${user.role} - Active: ${user.isActive}`);
    });
    
    // Check if there's an admin user
    const adminUsers = users.filter(user => user.role === 'admin');
    console.log(`\nFound ${adminUsers.length} admin users:`);
    adminUsers.forEach(user => {
      console.log(`- ${user.username} (${user.email})`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
