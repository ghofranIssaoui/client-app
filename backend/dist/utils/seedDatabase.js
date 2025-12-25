"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importStar(require("../models/User"));
const Client_1 = __importDefault(require("../models/Client"));
const Repair_1 = __importStar(require("../models/Repair"));
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/client-management';
const seedDatabase = async () => {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB');
        // Clear existing data
        await User_1.default.deleteMany({});
        await Client_1.default.deleteMany({});
        await Repair_1.default.deleteMany({});
        console.log('Cleared existing data');
        // Create demo users
        const demoUsers = [
            {
                username: 'admin',
                email: 'admin@repappburo.com',
                password: 'admin123',
                firstName: 'Admin',
                lastName: 'User',
                role: User_1.UserRole.ADMIN
            },
            {
                username: 'rsc_user',
                email: 'rsc@repappburo.com',
                password: 'rsc123',
                firstName: 'RSC',
                lastName: 'Manager',
                role: User_1.UserRole.RSC
            },
            {
                username: 'cs_user',
                email: 'cs@repappburo.com',
                password: 'cs123',
                firstName: 'Customer',
                lastName: 'Service',
                role: User_1.UserRole.RESPONSABLE
            },
            {
                username: 'tech_user',
                email: 'tech@repappburo.com',
                password: 'tech123',
                firstName: 'Technician',
                lastName: 'User',
                role: User_1.UserRole.TECHNICIAN
            }
        ];
        const createdUsers = [];
        for (const userData of demoUsers) {
            const salt = await bcryptjs_1.default.genSalt(12);
            const hashedPassword = await bcryptjs_1.default.hash(userData.password, salt);
            const user = new User_1.default({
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
            const client = new Client_1.default(clientData);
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
                status: Repair_1.RepairStatus.IN_PROGRESS,
                assignedTo: createdUsers[3]._id, // Technician
                parts: ['Screen Assembly', 'Battery'],
                notes: 'Customer approved repair estimate',
                createdBy: createdUsers[1]._id // RSC
            },
            {
                clientId: createdClients[1]._id,
                device: 'MacBook Pro 2020',
                issue: 'Keyboard not working, trackpad issues',
                status: Repair_1.RepairStatus.DEPOSITED,
                assignedTo: createdUsers[3]._id, // Technician
                parts: ['Keyboard Assembly'],
                notes: 'Waiting for parts to arrive',
                createdBy: createdUsers[1]._id // RSC
            },
            {
                clientId: createdClients[2]._id,
                device: 'Samsung Galaxy S21',
                issue: 'Water damage, charging port issues',
                status: Repair_1.RepairStatus.COMPLETED,
                assignedTo: createdUsers[3]._id, // Technician
                parts: ['Charging Port', 'Battery'],
                notes: 'Repair completed successfully',
                createdBy: createdUsers[1]._id // RSC
            },
            {
                clientId: createdClients[3]._id,
                device: 'iPad Air',
                issue: 'Screen flickering, software issues',
                status: Repair_1.RepairStatus.RETURNED,
                assignedTo: createdUsers[3]._id, // Technician
                parts: [],
                notes: 'Software update resolved the issue',
                createdBy: createdUsers[1]._id // RSC
            },
            {
                clientId: createdClients[4]._id,
                device: 'Dell XPS 15',
                issue: 'Overheating, fan noise',
                status: Repair_1.RepairStatus.IN_PROGRESS,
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
            const repair = new Repair_1.default(repairData);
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
    }
    catch (error) {
        console.error('Error seeding database:', error);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
};
exports.seedDatabase = seedDatabase;
// Run if called directly
if (require.main === module) {
    (0, exports.seedDatabase)();
}
//# sourceMappingURL=seedDatabase.js.map