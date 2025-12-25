"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const ticketController_1 = require("../controllers/ticketController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const Ticket_1 = require("../models/Ticket");
const router = (0, express_1.Router)();
const createTicketValidation = [
    (0, express_validator_1.body)('title').notEmpty().withMessage('Ticket title is required').trim(),
    (0, express_validator_1.body)('description').notEmpty().withMessage('Ticket description is required').trim(),
    (0, express_validator_1.body)('clientId').isMongoId().withMessage('Valid client ID is required'),
    (0, express_validator_1.body)('priority').optional().isIn(Object.values(Ticket_1.TicketPriority)),
    (0, express_validator_1.body)('category').optional().isIn(Object.values(Ticket_1.TicketCategory)),
    (0, express_validator_1.body)('tags').optional().isArray(),
    (0, express_validator_1.body)('attachments').optional().isArray(),
];
const updateTicketValidation = [
    (0, express_validator_1.body)('title').optional().notEmpty().withMessage('Ticket title cannot be empty').trim(),
    (0, express_validator_1.body)('description').optional().notEmpty().withMessage('Ticket description cannot be empty').trim(),
    (0, express_validator_1.body)('priority').optional().isIn(Object.values(Ticket_1.TicketPriority)),
    (0, express_validator_1.body)('category').optional().isIn(Object.values(Ticket_1.TicketCategory)),
    (0, express_validator_1.body)('status').optional().isIn(Object.values(Ticket_1.TicketStatus)),
    (0, express_validator_1.body)('tags').optional().isArray(),
    (0, express_validator_1.body)('attachments').optional().isArray(),
];
const assignTicketValidation = [
    (0, express_validator_1.body)('assignedTo').isMongoId().withMessage('Valid user ID is required'),
];
const closeTicketValidation = [
    (0, express_validator_1.body)('resolution').notEmpty().withMessage('Resolution is required when closing ticket').trim(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canViewAllTickets'), ticketController_1.getTickets);
router.get('/stats', (0, permissions_1.requirePermission)('canViewAllTickets'), ticketController_1.getTicketStats);
router.get('/:id', (0, permissions_1.requirePermission)('canViewAllTickets'), ticketController_1.getTicket);
router.post('/', (0, permissions_1.requirePermission)('canManageTickets'), createTicketValidation, ticketController_1.createTicket);
router.put('/:id', (0, permissions_1.requirePermission)('canManageTickets'), updateTicketValidation, ticketController_1.updateTicket);
router.patch('/:id/assign', (0, permissions_1.requirePermission)('canAssignTickets'), assignTicketValidation, ticketController_1.assignTicket);
router.patch('/:id/close', (0, permissions_1.requirePermission)('canCloseTickets'), closeTicketValidation, ticketController_1.closeTicket);
router.delete('/:id', (0, permissions_1.requirePermission)('canManageTickets'), ticketController_1.deleteTicket);
exports.default = router;
//# sourceMappingURL=ticketRoutes.js.map