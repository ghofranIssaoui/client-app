"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const clientController_1 = require("../controllers/clientController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const router = (0, express_1.Router)();
const createClientValidation = [
    (0, express_validator_1.body)('name').notEmpty().withMessage('Client name is required').trim(),
    (0, express_validator_1.body)('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    (0, express_validator_1.body)('phone').optional().trim(),
    (0, express_validator_1.body)('company').optional().trim(),
    (0, express_validator_1.body)('address').optional().trim(),
    (0, express_validator_1.body)('deviceType').optional().trim(),
    (0, express_validator_1.body)('deviceBrand').optional().trim(),
    (0, express_validator_1.body)('deviceModel').optional().trim(),
    (0, express_validator_1.body)('serialNumber').optional().trim(),
    (0, express_validator_1.body)('symptoms').optional().trim(),
];
const updateClientValidation = [
    (0, express_validator_1.body)('name').optional().notEmpty().withMessage('Client name cannot be empty').trim(),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    (0, express_validator_1.body)('phone').optional().trim(),
    (0, express_validator_1.body)('company').optional().trim(),
    (0, express_validator_1.body)('address').optional().trim(),
    (0, express_validator_1.body)('deviceType').optional().trim(),
    (0, express_validator_1.body)('deviceBrand').optional().trim(),
    (0, express_validator_1.body)('deviceModel').optional().trim(),
    (0, express_validator_1.body)('serialNumber').optional().trim(),
    (0, express_validator_1.body)('symptoms').optional().trim(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canViewAllClients'), clientController_1.getClients);
router.get('/:id', (0, permissions_1.requirePermission)('canViewAllClients'), clientController_1.getClient);
router.post('/', (0, permissions_1.requirePermission)('canManageClients'), createClientValidation, clientController_1.createClient);
router.put('/:id', (0, permissions_1.requirePermission)('canManageClients'), updateClientValidation, clientController_1.updateClient);
router.delete('/:id', (0, permissions_1.requirePermission)('canManageClients'), clientController_1.deleteClient);
exports.default = router;
//# sourceMappingURL=clientRoutes.js.map