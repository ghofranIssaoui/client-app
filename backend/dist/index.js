"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = __importDefault(require("./config/database"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const clientRoutes_1 = __importDefault(require("./routes/clientRoutes"));
const repairRoutes_1 = __importDefault(require("./routes/repairRoutes"));
const inventoryRoutes_1 = __importDefault(require("./routes/inventoryRoutes"));
const invoiceRoutes_1 = __importDefault(require("./routes/invoiceRoutes"));
const technicianRoutes_1 = __importDefault(require("./routes/technicianRoutes"));
const settingsRoutes_1 = __importDefault(require("./routes/settingsRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
(0, database_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Client Management System Backend!',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            clients: '/api/clients',
            repairs: '/api/repairs'
        }
    });
});
app.use('/api/auth', authRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/clients', clientRoutes_1.default);
app.use('/api/repairs', repairRoutes_1.default);
app.use('/api/inventory', inventoryRoutes_1.default);
app.use('/api/invoices', invoiceRoutes_1.default);
app.use('/api/technicians', technicianRoutes_1.default);
app.use('/api/settings', settingsRoutes_1.default);
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API Documentation: http://localhost:${PORT}/`);
});
//# sourceMappingURL=index.js.map