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
const resetPassword = async () => {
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
        console.log('Current user:', user.username, 'Role:', user.role);
        // Set password to "password123"
        const salt = await bcryptjs_1.default.genSalt(12);
        const hashedPassword = await bcryptjs_1.default.hash('password123', salt);
        await db.collection('users').updateOne({ username: 'cs_user' }, { $set: { password: hashedPassword } });
        console.log('Password for cs_user has been reset to: password123');
        process.exit(0);
    }
    catch (error) {
        console.error('Error resetting password:', error);
        process.exit(1);
    }
};
resetPassword();
//# sourceMappingURL=resetPassword.js.map