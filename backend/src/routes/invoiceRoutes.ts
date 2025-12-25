import { Router } from 'express';
import { body } from 'express-validator';
import {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
  sendInvoiceEmail as sendInvoiceEmailController,
} from '../controllers/invoiceController';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';

const router = Router();

const createInvoiceValidation = [
  body('repairId').notEmpty().withMessage('Repair ID is required').trim(),
  body('clientId').notEmpty().withMessage('Client ID is required').trim(),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
  body('status').optional().isIn(['pending', 'paid', 'overdue']).withMessage('Invalid status'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('dueDate').notEmpty().withMessage('Due date is required').isISO8601().withMessage('Invalid due date format'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.description').notEmpty().withMessage('Item description is required').trim(),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Item quantity must be at least 1'),
  body('items.*.price').isFloat({ min: 0 }).withMessage('Item price must be non-negative'),
];

const updateInvoiceValidation = [
  body('status').optional().isIn(['pending', 'paid', 'overdue']).withMessage('Invalid status'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
  body('dueDate').optional().isISO8601().withMessage('Invalid due date format'),
  body('items').optional().isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.description').optional().notEmpty().withMessage('Item description cannot be empty').trim(),
  body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Item quantity must be at least 1'),
  body('items.*.price').optional().isFloat({ min: 0 }).withMessage('Item price must be non-negative'),
];

const sendEmailValidation = [
  body('clientEmail').isEmail().withMessage('Valid client email is required').normalizeEmail(),
  body('clientName').notEmpty().withMessage('Client name is required').trim(),
];

router.use(authenticate);

router.get('/', requirePermission('canGenerateInvoices'), getInvoices);
router.get('/stats', requirePermission('canGenerateInvoices'), getInvoiceStats);
router.get('/:id', requirePermission('canGenerateInvoices'), getInvoice);
router.post('/', requirePermission('canGenerateInvoices'), createInvoiceValidation, createInvoice);
router.put('/:id', requirePermission('canGenerateInvoices'), updateInvoiceValidation, updateInvoice);
router.delete('/:id', requirePermission('canGenerateInvoices'), deleteInvoice);
router.post('/:id/send', requirePermission('canGenerateInvoices'), sendEmailValidation, sendInvoiceEmailController);

export default router;
