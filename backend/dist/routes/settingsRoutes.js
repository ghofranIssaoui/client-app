"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const settingsController_1 = require("../controllers/settingsController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply authentication middleware to all routes
router.use(auth_1.authenticate);
// Company settings routes
router.get('/company', (0, auth_1.requirePermission)('canManageSettings'), settingsController_1.getCompanySettings);
router.put('/company', (0, auth_1.requirePermission)('canManageSettings'), [
    (0, express_validator_1.body)('companyName').optional().notEmpty().withMessage('Company name cannot be empty'),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Please provide a valid email'),
    (0, express_validator_1.body)('address').optional().notEmpty().withMessage('Address cannot be empty'),
    (0, express_validator_1.body)('phone').optional().isMobilePhone('any').withMessage('Please provide a valid phone number'),
], settingsController_1.updateCompanySettings);
// System settings routes
router.get('/system', (0, auth_1.requirePermission)('canManageSettings'), settingsController_1.getSystemSettings);
router.put('/system', (0, auth_1.requirePermission)('canManageSettings'), [
    (0, express_validator_1.body)('autoBackup').optional().isBoolean(),
    (0, express_validator_1.body)('emailNotifications').optional().isBoolean(),
    (0, express_validator_1.body)('maintenanceMode').optional().isBoolean(),
    (0, express_validator_1.body)('maxFileSize').optional().isInt({ min: 1, max: 100 }),
    (0, express_validator_1.body)('sessionTimeout').optional().isInt({ min: 5, max: 1440 }),
], settingsController_1.updateSystemSettings);
exports.default = router;
//# sourceMappingURL=settingsRoutes.js.map