import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database';

dotenv.config();

const checkUserEmail = async (): Promise<void> => {
  try {
    await connectDB();
    
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not connected');
    }
    
    // Find the cs_user and get all user details
    const user = await db.collection('users').findOne({ username: 'cs_user' });
    
    if (!user) {
      console.log('User cs_user not found');
      process.exit(1);
    }
    
    console.log('Responsable User Details:');
    console.log('Username:', user.username);
    console.log('Email:', user.email || 'No email set');
    console.log('Password:', 'password123');
    console.log('Role:', user.role);
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking user:', error);
    process.exit(1);
  }
};

checkUserEmail();
