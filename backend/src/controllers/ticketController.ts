import { Response } from 'express';
import Ticket, { ITicket, TicketStatus, TicketPriority, TicketCategory } from '../models/Ticket';
import { AuthRequest } from '../middleware/auth';

export const getTickets = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, priority, category, assignedTo, clientId } = req.query;
    const filter: any = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (clientId) filter.clientId = clientId;

    const tickets: ITicket[] = await Ticket.find(filter)
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tickets', error });
  }
};

export const getTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ticket: ITicket | null = await Ticket.findById(req.params.id)
      .populate('clientId', 'name email company phone address')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role');

    if (!ticket) {
      res.status(404).json({ message: 'Ticket not found' });
      return;
    }

    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching ticket', error });
  }
};

export const createTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ticketData = {
      ...req.body,
      createdBy: req.user?._id,
    };

    const ticket = new Ticket(ticketData);
    const savedTicket: ITicket = await ticket.save();

    const populatedTicket = await Ticket.findById(savedTicket._id)
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role');

    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(400).json({ message: 'Error creating ticket', error });
  }
};

export const updateTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, priority, category, tags, resolution, assignedTo } = req.body;
    const updateData: any = { status, priority, category, tags, assignedTo };

    if (status === TicketStatus.RESOLVED && !resolution) {
      res.status(400).json({ message: 'Resolution is required when marking ticket as resolved' });
      return;
    }

    if (status === TicketStatus.RESOLVED) {
      updateData.resolvedAt = new Date();
      updateData.resolution = resolution;
    }

    const ticket: ITicket | null = await Ticket.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role');

    if (!ticket) {
      res.status(404).json({ message: 'Ticket not found' });
      return;
    }

    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ message: 'Error updating ticket', error });
  }
};

export const assignTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { assignedTo } = req.body;

    const ticket: ITicket | null = await Ticket.findByIdAndUpdate(
      req.params.id,
      { 
        assignedTo,
        status: TicketStatus.IN_PROGRESS 
      },
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role');

    if (!ticket) {
      res.status(404).json({ message: 'Ticket not found' });
      return;
    }

    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ message: 'Error assigning ticket', error });
  }
};

export const closeTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { resolution } = req.body;

    if (!resolution) {
      res.status(400).json({ message: 'Resolution is required when closing ticket' });
      return;
    }

    const ticket: ITicket | null = await Ticket.findByIdAndUpdate(
      req.params.id,
      { 
        status: TicketStatus.CLOSED,
        resolution,
        resolvedAt: new Date()
      },
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('createdBy', 'firstName lastName email role');

    if (!ticket) {
      res.status(404).json({ message: 'Ticket not found' });
      return;
    }

    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ message: 'Error closing ticket', error });
  }
};

export const deleteTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ticket: ITicket | null = await Ticket.findByIdAndDelete(req.params.id);

    if (!ticket) {
      res.status(404).json({ message: 'Ticket not found' });
      return;
    }

    res.status(200).json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting ticket', error });
  }
};

export const getTicketStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Ticket.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Ticket.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const categoryStats = await Ticket.aggregate([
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
  } catch (error) {
    res.status(500).json({ message: 'Error fetching ticket statistics', error });
  }
};
