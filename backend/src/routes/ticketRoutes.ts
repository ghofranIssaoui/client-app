import { Router } from 'express';
import { body } from 'express-validator';
import {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  assignTicket,
  closeTicket,
  deleteTicket,
  getTicketStats,
} from '../controllers/ticketController';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';
import { TicketStatus, TicketPriority, TicketCategory } from '../models/Ticket';

const router = Router();

const createTicketValidation = [
  body('title').notEmpty().withMessage('Ticket title is required').trim(),
  body('description').notEmpty().withMessage('Ticket description is required').trim(),
  body('clientId').isMongoId().withMessage('Valid client ID is required'),
  body('priority').optional().isIn(Object.values(TicketPriority)),
  body('category').optional().isIn(Object.values(TicketCategory)),
  body('tags').optional().isArray(),
  body('attachments').optional().isArray(),
];

const updateTicketValidation = [
  body('title').optional().notEmpty().withMessage('Ticket title cannot be empty').trim(),
  body('description').optional().notEmpty().withMessage('Ticket description cannot be empty').trim(),
  body('priority').optional().isIn(Object.values(TicketPriority)),
  body('category').optional().isIn(Object.values(TicketCategory)),
  body('status').optional().isIn(Object.values(TicketStatus)),
  body('tags').optional().isArray(),
  body('attachments').optional().isArray(),
];

const assignTicketValidation = [
  body('assignedTo').isMongoId().withMessage('Valid user ID is required'),
];

const closeTicketValidation = [
  body('resolution').notEmpty().withMessage('Resolution is required when closing ticket').trim(),
];

router.use(authenticate);

router.get('/', requirePermission('canViewAllTickets'), getTickets);
router.get('/stats', requirePermission('canViewAllTickets'), getTicketStats);
router.get('/:id', requirePermission('canViewAllTickets'), getTicket);
router.post('/', requirePermission('canManageTickets'), createTicketValidation, createTicket);
router.put('/:id', requirePermission('canManageTickets'), updateTicketValidation, updateTicket);
router.patch('/:id/assign', requirePermission('canAssignTickets'), assignTicketValidation, assignTicket);
router.patch('/:id/close', requirePermission('canCloseTickets'), closeTicketValidation, closeTicket);
router.delete('/:id', requirePermission('canManageTickets'), deleteTicket);

export default router;
