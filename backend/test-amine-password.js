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
      
      // Test with "amine123"
      const isValid = await bcrypt.compare('amine123', user.password);
      console.log(`Password 'amine123' valid: ${isValid}`);
      
      if (isValid) {
        console.log('SUCCESS! The password is "amine123"');
      } else {
        // Test other variations
        const variations = ['amine', '123', 'mouhamd123', 'mouhamd'];
        for (const pwd of variations) {
          const valid = await bcrypt.compare(pwd, user.password);
          console.log(`Password '${pwd}' valid: ${valid}`);
        }
      }
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
