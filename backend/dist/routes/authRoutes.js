"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const registerValidation = [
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
const loginValidation = [
    (0, express_validator_1.body)('username').notEmpty().withMessage('Username or email is required'),
    (0, express_validator_1.body)('password').notEmpty().withMessage('Password is required'),
];
const updateProfileValidation = [
    (0, express_validator_1.body)('firstName').optional().notEmpty().withMessage('First name cannot be empty').trim(),
    (0, express_validator_1.body)('lastName').optional().notEmpty().withMessage('Last name cannot be empty').trim(),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
];
router.post('/register', registerValidation, authController_1.register);
router.post('/login', loginValidation, authController_1.login);
router.get('/profile', auth_1.authenticate, authController_1.getProfile);
router.put('/profile', auth_1.authenticate, updateProfileValidation, authController_1.updateProfile);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map