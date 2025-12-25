import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database';

dotenv.config();

const updateRoles = async (): Promise<void> => {
  try {
    await connectDB();
    
    // Update all users with 'customer-service' role to 'responsable'
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database not connected');
    }
    
    const result = await db.collection('users').updateMany(
      { role: 'customer-service' },
      { $set: { role: 'responsable' } }
    );
    
    console.log(`Updated ${result.modifiedCount} users from 'customer-service' to 'responsable'`);
    
    // Check the updated users
    const users = await db.collection('users').find({}).toArray();
    console.log('Current users and their roles:');
    users.forEach((user: any) => {
      console.log(`- ${user.username}: ${user.role}`);
    });
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error updating roles:', error);
    process.exit(1);
  }
};

updateRoles();
