import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User, { UserRole } from '../models/User';
import Client from '../models/Client';
import Repair, { RepairStatus } from '../models/Repair';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/client-management';

export const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Client.deleteMany({});
    await Repair.deleteMany({});
    console.log('Cleared existing data');

    // Create demo users
    const demoUsers = [
      {
        username: 'admin',
        email: 'admin@repappburo.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN
      },
      {
        username: 'rsc_user',
        email: 'rsc@repappburo.com',
        password: 'rsc123',
        firstName: 'RSC',
        lastName: 'Manager',
        role: UserRole.RSC
      },
      {
        username: 'cs_user',
        email: 'cs@repappburo.com',
        password: 'cs123',
        firstName: 'Customer',
        lastName: 'Service',
        role: UserRole.RESPONSABLE
      },
      {
        username: 'tech_user',
        email: 'tech@repappburo.com',
        password: 'tech123',
        firstName: 'Technician',
        lastName: 'User',
        role: UserRole.TECHNICIAN
      }
    ];

    const createdUsers = [];
    for (const userData of demoUsers) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      
      const savedUser = await user.save();
      createdUsers.push(savedUser);
      console.log(`Created user: ${savedUser.username} (${savedUser.email})`);
    }

    // Create demo clients
    const demoClients = [
      {
        name: 'John Doe',
        email: 'john.doe@email.com',
        phone: '+1234567890',
        company: 'Tech Corp',
        address: '123 Main St, City, State'
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@email.com',
        phone: '+0987654321',
        company: 'Design Inc',
        address: '456 Oak Ave, Town, State'
      },
      {
        name: 'Bob Johnson',
        email: 'bob.johnson@email.com',
        phone: '+1122334455',
        company: 'Startup LLC',
        address: '789 Pine Rd, Village, State'
      },
      {
        name: 'Alice Brown',
        email: 'alice.brown@email.com',
        phone: '+5544332211',
        company: 'Consulting Co',
        address: '321 Elm St, County, State'
      },
      {
        name: 'Charlie Wilson',
        email: 'charlie.wilson@email.com',
        phone: '+9988776655',
        company: 'Media Group',
        address: '654 Maple Dr, Metro, State'
      }
    ];

    const createdClients = [];
    for (const clientData of demoClients) {
      const client = new Client(clientData);
      const savedClient = await client.save();
      createdClients.push(savedClient);
      console.log(`Created client: ${savedClient.name}`);
    }

    // Create demo repairs
    const demoRepairs = [
      {
        clientId: createdClients[0]._id,
        device: 'iPhone 13 Pro',
        issue: 'Screen cracked, battery replacement needed',
        status: RepairStatus.IN_PROGRESS,
        assignedTo: createdUsers[3]._id, // Technician
        parts: ['Screen Assembly', 'Battery'],
        notes: 'Customer approved repair estimate',
        createdBy: createdUsers[1]._id // RSC
      },
      {
        clientId: createdClients[1]._id,
        device: 'MacBook Pro 2020',
        issue: 'Keyboard not working, trackpad issues',
        status: RepairStatus.DEPOSITED,
        assignedTo: createdUsers[3]._id, // Technician
        parts: ['Keyboard Assembly'],
        notes: 'Waiting for parts to arrive',
        createdBy: createdUsers[1]._id // RSC
      },
      {
        clientId: createdClients[2]._id,
        device: 'Samsung Galaxy S21',
        issue: 'Water damage, charging port issues',
        status: RepairStatus.COMPLETED,
        assignedTo: createdUsers[3]._id, // Technician
        parts: ['Charging Port', 'Battery'],
        notes: 'Repair completed successfully',
        createdBy: createdUsers[1]._id // RSC
      },
      {
        clientId: createdClients[3]._id,
        device: 'iPad Air',
        issue: 'Screen flickering, software issues',
        status: RepairStatus.RETURNED,
        assignedTo: createdUsers[3]._id, // Technician
        parts: [],
        notes: 'Software update resolved the issue',
        createdBy: createdUsers[1]._id // RSC
      },
      {
        clientId: createdClients[4]._id,
        device: 'Dell XPS 15',
        issue: 'Overheating, fan noise',
        status: RepairStatus.IN_PROGRESS,
        assignedTo: createdUsers[3]._id, // Technician
        parts: ['Thermal Paste', 'Cooling Fan'],
        notes: 'Thermal paste replacement needed',
        createdBy: createdUsers[1]._id // RSC
      }
    ];

    for (let i = 0; i < demoRepairs.length; i++) {
      const repairData = {
        ...demoRepairs[i],
        repairId: `#REP-${String(i + 1).padStart(3, '0')}`
      };
      
      const repair = new Repair(repairData);
      const savedRepair = await repair.save();
      console.log(`Created repair: ${savedRepair.repairId} for ${savedRepair.clientId}`);
    }

    console.log('\n=== Database Seeding Complete ===');
    console.log('\nDemo Login Credentials:');
    console.log('Admin: admin@repappburo.com / admin123 (role: admin)');
    console.log('RSC: rsc@repappburo.com / rsc123 (role: rsc)');
    console.log('Customer Service: cs@repappburo.com / cs123 (role: customer-service)');
    console.log('Technician: tech@repappburo.com / tech123 (role: technician)');
    console.log('\nDemo Data Created:');
    console.log(`- ${createdUsers.length} users`);
    console.log(`- ${createdClients.length} clients`);
    console.log(`- ${demoRepairs.length} repairs`);

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}
