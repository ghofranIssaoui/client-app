"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTicketStats = exports.deleteTicket = exports.closeTicket = exports.assignTicket = exports.updateTicket = exports.createTicket = exports.getTicket = exports.getTickets = void 0;
const Ticket_1 = __importStar(require("../models/Ticket"));
const getTickets = async (req, res) => {
    try {
        const { status, priority, category, assignedTo, clientId } = req.query;
        const filter = {};
        if (status)
            filter.status = status;
        if (priority)
            filter.priority = priority;
        if (category)
            filter.category = category;
        if (assignedTo)
            filter.assignedTo = assignedTo;
        if (clientId)
            filter.clientId = clientId;
        const tickets = await Ticket_1.default.find(filter)
            .populate('clientId', 'name email company')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role')
            .sort({ createdAt: -1 });
        res.status(200).json(tickets);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching tickets', error });
    }
};
exports.getTickets = getTickets;
const getTicket = async (req, res) => {
    try {
        const ticket = await Ticket_1.default.findById(req.params.id)
            .populate('clientId', 'name email company phone address')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role');
        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }
        res.status(200).json(ticket);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching ticket', error });
    }
};
exports.getTicket = getTicket;
const createTicket = async (req, res) => {
    try {
        const ticketData = {
            ...req.body,
            createdBy: req.user?._id,
        };
        const ticket = new Ticket_1.default(ticketData);
        const savedTicket = await ticket.save();
        const populatedTicket = await Ticket_1.default.findById(savedTicket._id)
            .populate('clientId', 'name email company')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role');
        res.status(201).json(populatedTicket);
    }
    catch (error) {
        res.status(400).json({ message: 'Error creating ticket', error });
    }
};
exports.createTicket = createTicket;
const updateTicket = async (req, res) => {
    try {
        const { status, priority, category, tags, resolution, assignedTo } = req.body;
        const updateData = { status, priority, category, tags, assignedTo };
        if (status === Ticket_1.TicketStatus.RESOLVED && !resolution) {
            res.status(400).json({ message: 'Resolution is required when marking ticket as resolved' });
            return;
        }
        if (status === Ticket_1.TicketStatus.RESOLVED) {
            updateData.resolvedAt = new Date();
            updateData.resolution = resolution;
        }
        const ticket = await Ticket_1.default.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
            .populate('clientId', 'name email company')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role');
        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }
        res.status(200).json(ticket);
    }
    catch (error) {
        res.status(400).json({ message: 'Error updating ticket', error });
    }
};
exports.updateTicket = updateTicket;
const assignTicket = async (req, res) => {
    try {
        const { assignedTo } = req.body;
        const ticket = await Ticket_1.default.findByIdAndUpdate(req.params.id, {
            assignedTo,
            status: Ticket_1.TicketStatus.IN_PROGRESS
        }, { new: true, runValidators: true })
            .populate('clientId', 'name email company')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role');
        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }
        res.status(200).json(ticket);
    }
    catch (error) {
        res.status(400).json({ message: 'Error assigning ticket', error });
    }
};
exports.assignTicket = assignTicket;
const closeTicket = async (req, res) => {
    try {
        const { resolution } = req.body;
        if (!resolution) {
            res.status(400).json({ message: 'Resolution is required when closing ticket' });
            return;
        }
        const ticket = await Ticket_1.default.findByIdAndUpdate(req.params.id, {
            status: Ticket_1.TicketStatus.CLOSED,
            resolution,
            resolvedAt: new Date()
        }, { new: true, runValidators: true })
            .populate('clientId', 'name email company')
            .populate('assignedTo', 'firstName lastName email role')
            .populate('createdBy', 'firstName lastName email role');
        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }
        res.status(200).json(ticket);
    }
    catch (error) {
        res.status(400).json({ message: 'Error closing ticket', error });
    }
};
exports.closeTicket = closeTicket;
const deleteTicket = async (req, res) => {
    try {
        const ticket = await Ticket_1.default.findByIdAndDelete(req.params.id);
        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }
        res.status(200).json({ message: 'Ticket deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting ticket', error });
    }
};
exports.deleteTicket = deleteTicket;
const getTicketStats = async (req, res) => {
    try {
        const stats = await Ticket_1.default.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);
        const priorityStats = await Ticket_1.default.aggregate([
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            }
        ]);
        const categoryStats = await Ticket_1.default.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);
        res.status(200).json({
            statusStats: stats,
            priorityStats,
            categoryStats,
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching ticket statistics', error });
    }
};
exports.getTicketStats = getTicketStats;
//# sourceMappingURL=ticketController.js.map