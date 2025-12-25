import { Router } from 'express';
import { body } from 'express-validator';
import {
  getRepairs,
  getRepair,
  createRepair,
  updateRepair,
  assignRepair,
  completeRepair,
  returnRepair,
  deleteRepair,
  getRepairStats,
} from '../controllers/repairController';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';
import { RepairStatus } from '../models/Repair';

const router = Router();

const createRepairValidation = [
  body('clientId').isMongoId().withMessage('Valid client ID is required'),
  body('device').notEmpty().withMessage('Device is required').trim(),
  body('issue').notEmpty().withMessage('Issue description is required').trim(),
  body('estimatedCompletion').optional().isISO8601().withMessage('Valid date required'),
  body('assignedTo').optional().isMongoId().withMessage('Valid user ID required'),
  body('parts').optional().isArray(),
  body('notes').optional().trim(),
];

const updateRepairValidation = [
  body('device').optional().notEmpty().withMessage('Device cannot be empty').trim(),
  body('issue').optional().notEmpty().withMessage('Issue cannot be empty').trim(),
  body('status').optional().isIn(Object.values(RepairStatus)),
  body('estimatedCompletion').optional().isISO8601().withMessage('Valid date required'),
  body('assignedTo').optional().isMongoId().withMessage('Valid user ID required'),
  body('parts').optional().isArray(),
  body('notes').optional().trim(),
];

const assignRepairValidation = [
  body('assignedTo').isMongoId().withMessage('Valid user ID is required'),
];

const completeRepairValidation = [
  body('finalDiagnosis').notEmpty().withMessage('Final diagnosis is required').trim(),
  body('repairDuration').isFloat({ min: 0 }).withMessage('Valid repair duration is required'),
  body('hourlyRate').optional().isFloat({ min: 0 }).withMessage('Valid hourly rate is required'),
  body('partsUsed').optional().isArray(),
  body('partsUsed.*.name').optional().notEmpty().withMessage('Part name is required'),
  body('partsUsed.*.quantity').optional().isFloat({ min: 0.1 }).withMessage('Part quantity is required'),
  body('partsUsed.*.sku').optional().notEmpty().withMessage('Part SKU is required'),
  body('partsUsed.*.price').optional().isFloat({ min: 0 }).withMessage('Part price is required'),
  body('notes').optional().trim(),
];

router.use(authenticate);

router.get('/', requirePermission('canViewAllTickets'), getRepairs);
router.get('/stats', requirePermission('canViewAllTickets'), getRepairStats);
router.get('/:id', requirePermission('canViewAllTickets'), getRepair);
router.post('/', requirePermission('canCreateTickets'), createRepairValidation, createRepair);
router.put('/:id', requirePermission('canManageTickets'), updateRepairValidation, updateRepair);
router.patch('/:id/assign', requirePermission('canAssignTickets'), assignRepairValidation, assignRepair);
router.patch('/:id/complete', requirePermission('canCloseTickets'), completeRepairValidation, completeRepair);
router.patch('/:id/return', requirePermission('canCloseTickets'), returnRepair);
router.delete('/:id', requirePermission('canCreateTickets'), deleteRepair);

export default router;
