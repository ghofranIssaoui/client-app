import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database';

dotenv.config();

const testLogin = async (): Promise<void> => {
  try {
    await connectDB();
    
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not connected');
    }
    
    // Find the cs_user
    const user = await db.collection('users').findOne({ username: 'cs_user' });
    
    if (!user) {
      console.log('User cs_user not found');
      process.exit(1);
    }
    
    console.log('Found user:', user.username);
    console.log('User role:', user.role);
    console.log('User is active:', user.isActive);
    
    // Test password verification
    const isPasswordValid = await bcrypt.compare('password123', user.password);
    console.log('Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('Password comparison failed');
      process.exit(1);
    }
    
    console.log('Login test passed! Use these credentials:');
    console.log('Username: cs_user');
    console.log('Password: password123');
    console.log('Role: responsable');
    
    process.exit(0);
  } catch (error) {
    console.error('Error testing login:', error);
    process.exit(1);
  }
};

testLogin();
