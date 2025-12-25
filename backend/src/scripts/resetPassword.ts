import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database';

dotenv.config();

const resetPassword = async (): Promise<void> => {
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
    
    console.log('Current user:', user.username, 'Role:', user.role);
    
    // Set password to "password123"
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    await db.collection('users').updateOne(
      { username: 'cs_user' },
      { $set: { password: hashedPassword } }
    );
    
    console.log('Password for cs_user has been reset to: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error resetting password:', error);
    process.exit(1);
  }
};

resetPassword();
