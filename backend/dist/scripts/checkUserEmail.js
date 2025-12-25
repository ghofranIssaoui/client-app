"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = __importDefault(require("../config/database"));
dotenv_1.default.config();
const checkUserEmail = async () => {
    try {
        await (0, database_1.default)();
        const db = mongoose_1.default.connection.db;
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
    }
    catch (error) {
        console.error('Error checking user:', error);
        process.exit(1);
    }
};
checkUserEmail();
//# sourceMappingURL=checkUserEmail.js.map