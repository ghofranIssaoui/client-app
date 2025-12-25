"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const router = (0, express_1.Router)();
const createUserValidation = [
    (0, express_validator_1.body)('username')
        .isLength({ min: 3 })
        .withMessage('Username must be at least 3 characters long')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    (0, express_validator_1.body)('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    (0, express_validator_1.body)('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    (0, express_validator_1.body)('firstName').notEmpty().withMessage('First name is required').trim(),
    (0, express_validator_1.body)('lastName').notEmpty().withMessage('Last name is required').trim(),
    (0, express_validator_1.body)('role').optional().isIn(['admin', 'rsc', 'responsable', 'technician']),
];
const updateUserValidation = [
    (0, express_validator_1.body)('firstName').optional().notEmpty().withMessage('First name cannot be empty').trim(),
    (0, express_validator_1.body)('lastName').optional().notEmpty().withMessage('Last name cannot be empty').trim(),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    (0, express_validator_1.body)('role').optional().isIn(['admin', 'rsc', 'responsable', 'technician']),
    (0, express_validator_1.body)('isActive').optional().isBoolean(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canManageUsers'), userController_1.getUsers);
router.get('/:id', (0, permissions_1.requirePermission)('canManageUsers'), userController_1.getUser);
router.post('/', (0, permissions_1.requirePermission)('canManageUsers'), createUserValidation, userController_1.createUser);
router.put('/:id', (0, permissions_1.requirePermission)('canManageUsers'), updateUserValidation, userController_1.updateUser);
router.delete('/:id', (0, permissions_1.requirePermission)('canManageUsers'), userController_1.deleteUser);
router.patch('/:id/toggle-status', (0, permissions_1.requirePermission)('canManageUsers'), userController_1.toggleUserStatus);
exports.default = router;
//# sourceMappingURL=userRoutes.js.map