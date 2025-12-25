"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const invoiceController_1 = require("../controllers/invoiceController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const router = (0, express_1.Router)();
const createInvoiceValidation = [
    (0, express_validator_1.body)('repairId').notEmpty().withMessage('Repair ID is required').trim(),
    (0, express_validator_1.body)('clientId').notEmpty().withMessage('Client ID is required').trim(),
    (0, express_validator_1.body)('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
    (0, express_validator_1.body)('status').optional().isIn(['pending', 'paid', 'overdue']).withMessage('Invalid status'),
    (0, express_validator_1.body)('date').optional().isISO8601().withMessage('Invalid date format'),
    (0, express_validator_1.body)('dueDate').notEmpty().withMessage('Due date is required').isISO8601().withMessage('Invalid due date format'),
    (0, express_validator_1.body)('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    (0, express_validator_1.body)('items.*.description').notEmpty().withMessage('Item description is required').trim(),
    (0, express_validator_1.body)('items.*.quantity').isInt({ min: 1 }).withMessage('Item quantity must be at least 1'),
    (0, express_validator_1.body)('items.*.price').isFloat({ min: 0 }).withMessage('Item price must be non-negative'),
];
const updateInvoiceValidation = [
    (0, express_validator_1.body)('status').optional().isIn(['pending', 'paid', 'overdue']).withMessage('Invalid status'),
    (0, express_validator_1.body)('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
    (0, express_validator_1.body)('dueDate').optional().isISO8601().withMessage('Invalid due date format'),
    (0, express_validator_1.body)('items').optional().isArray({ min: 1 }).withMessage('At least one item is required'),
    (0, express_validator_1.body)('items.*.description').optional().notEmpty().withMessage('Item description cannot be empty').trim(),
    (0, express_validator_1.body)('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Item quantity must be at least 1'),
    (0, express_validator_1.body)('items.*.price').optional().isFloat({ min: 0 }).withMessage('Item price must be non-negative'),
];
const sendEmailValidation = [
    (0, express_validator_1.body)('clientEmail').isEmail().withMessage('Valid client email is required').normalizeEmail(),
    (0, express_validator_1.body)('clientName').notEmpty().withMessage('Client name is required').trim(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canGenerateInvoices'), invoiceController_1.getInvoices);
router.get('/stats', (0, permissions_1.requirePermission)('canGenerateInvoices'), invoiceController_1.getInvoiceStats);
router.get('/:id', (0, permissions_1.requirePermission)('canGenerateInvoices'), invoiceController_1.getInvoice);
router.post('/', (0, permissions_1.requirePermission)('canGenerateInvoices'), createInvoiceValidation, invoiceController_1.createInvoice);
router.put('/:id', (0, permissions_1.requirePermission)('canGenerateInvoices'), updateInvoiceValidation, invoiceController_1.updateInvoice);
router.delete('/:id', (0, permissions_1.requirePermission)('canGenerateInvoices'), invoiceController_1.deleteInvoice);
router.post('/:id/send', (0, permissions_1.requirePermission)('canGenerateInvoices'), sendEmailValidation, invoiceController_1.sendInvoiceEmail);
exports.default = router;
//# sourceMappingURL=invoiceRoutes.js.map