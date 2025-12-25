"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const repairController_1 = require("../controllers/repairController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const Repair_1 = require("../models/Repair");
const router = (0, express_1.Router)();
const createRepairValidation = [
    (0, express_validator_1.body)('clientId').isMongoId().withMessage('Valid client ID is required'),
    (0, express_validator_1.body)('device').notEmpty().withMessage('Device is required').trim(),
    (0, express_validator_1.body)('issue').notEmpty().withMessage('Issue description is required').trim(),
    (0, express_validator_1.body)('estimatedCompletion').optional().isISO8601().withMessage('Valid date required'),
    (0, express_validator_1.body)('assignedTo').optional().isMongoId().withMessage('Valid user ID required'),
    (0, express_validator_1.body)('parts').optional().isArray(),
    (0, express_validator_1.body)('notes').optional().trim(),
];
const updateRepairValidation = [
    (0, express_validator_1.body)('device').optional().notEmpty().withMessage('Device cannot be empty').trim(),
    (0, express_validator_1.body)('issue').optional().notEmpty().withMessage('Issue cannot be empty').trim(),
    (0, express_validator_1.body)('status').optional().isIn(Object.values(Repair_1.RepairStatus)),
    (0, express_validator_1.body)('estimatedCompletion').optional().isISO8601().withMessage('Valid date required'),
    (0, express_validator_1.body)('assignedTo').optional().isMongoId().withMessage('Valid user ID required'),
    (0, express_validator_1.body)('parts').optional().isArray(),
    (0, express_validator_1.body)('notes').optional().trim(),
];
const assignRepairValidation = [
    (0, express_validator_1.body)('assignedTo').isMongoId().withMessage('Valid user ID is required'),
];
const completeRepairValidation = [
    (0, express_validator_1.body)('finalDiagnosis').notEmpty().withMessage('Final diagnosis is required').trim(),
    (0, express_validator_1.body)('repairDuration').isFloat({ min: 0 }).withMessage('Valid repair duration is required'),
    (0, express_validator_1.body)('hourlyRate').optional().isFloat({ min: 0 }).withMessage('Valid hourly rate is required'),
    (0, express_validator_1.body)('partsUsed').optional().isArray(),
    (0, express_validator_1.body)('partsUsed.*.name').optional().notEmpty().withMessage('Part name is required'),
    (0, express_validator_1.body)('partsUsed.*.quantity').optional().isFloat({ min: 0.1 }).withMessage('Part quantity is required'),
    (0, express_validator_1.body)('partsUsed.*.sku').optional().notEmpty().withMessage('Part SKU is required'),
    (0, express_validator_1.body)('partsUsed.*.price').optional().isFloat({ min: 0 }).withMessage('Part price is required'),
    (0, express_validator_1.body)('notes').optional().trim(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canViewAllTickets'), repairController_1.getRepairs);
router.get('/stats', (0, permissions_1.requirePermission)('canViewAllTickets'), repairController_1.getRepairStats);
router.get('/:id', (0, permissions_1.requirePermission)('canViewAllTickets'), repairController_1.getRepair);
router.post('/', (0, permissions_1.requirePermission)('canCreateTickets'), createRepairValidation, repairController_1.createRepair);
router.put('/:id', (0, permissions_1.requirePermission)('canManageTickets'), updateRepairValidation, repairController_1.updateRepair);
router.patch('/:id/assign', (0, permissions_1.requirePermission)('canAssignTickets'), assignRepairValidation, repairController_1.assignRepair);
router.patch('/:id/complete', (0, permissions_1.requirePermission)('canCloseTickets'), completeRepairValidation, repairController_1.completeRepair);
router.patch('/:id/return', (0, permissions_1.requirePermission)('canCloseTickets'), repairController_1.returnRepair);
router.delete('/:id', (0, permissions_1.requirePermission)('canCreateTickets'), repairController_1.deleteRepair);
exports.default = router;
//# sourceMappingURL=repairRoutes.js.map