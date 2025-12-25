"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("../config/database"));
dotenv_1.default.config();
const testLogin = async () => {
    try {
        await (0, database_1.default)();
        const db = mongoose_1.default.connection.db;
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
        const isPasswordValid = await bcryptjs_1.default.compare('password123', user.password);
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
    }
    catch (error) {
        console.error('Error testing login:', error);
        process.exit(1);
    }
};
testLogin();
//# sourceMappingURL=testLogin.js.map