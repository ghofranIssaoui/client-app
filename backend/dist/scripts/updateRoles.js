"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = __importDefault(require("../config/database"));
dotenv_1.default.config();
const updateRoles = async () => {
    try {
        await (0, database_1.default)();
        // Update all users with 'customer-service' role to 'responsable'
        const db = mongoose_1.default.connection.db;
        if (!db) {
            throw new Error('Database not connected');
        }
        const result = await db.collection('users').updateMany({ role: 'customer-service' }, { $set: { role: 'responsable' } });
        console.log(`Updated ${result.modifiedCount} users from 'customer-service' to 'responsable'`);
        // Check the updated users
        const users = await db.collection('users').find({}).toArray();
        console.log('Current users and their roles:');
        users.forEach((user) => {
            console.log(`- ${user.username}: ${user.role}`);
        });
        await mongoose_1.default.connection.close();
        process.exit(0);
    }
    catch (error) {
        console.error('Error updating roles:', error);
        process.exit(1);
    }
};
updateRoles();
//# sourceMappingURL=updateRoles.js.map