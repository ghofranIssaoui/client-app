import { Response } from 'express';
import Repair, { IRepair, RepairStatus } from '../models/Repair';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';

export const getRepairs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, clientId, assignedTo } = req.query;
    const filter: any = {};

    if (status) filter.status = status;
    if (clientId) filter.clientId = clientId;
    if (assignedTo) filter.assignedTo = assignedTo;

    // If user is a technician, only show repairs assigned to them
    if (req.user?.role === 'technician') {
      filter.assignedTo = req.user._id;
    }

    const repairs: IRepair[] = await Repair.find(filter)
      .populate('clientId', 'name email company phone')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .sort({ depositedAt: -1 });

    res.status(200).json(repairs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching repairs', error });
  }
};

export const getRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const repair: IRepair | null = await Repair.findById(req.params.id)
      .populate('clientId', 'name email company phone address')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    res.status(200).json(repair);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching repair', error });
  }
};

export const createRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('Received repair creation request:', req.body);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
      return;
    }

    const lastRepair = await Repair.findOne().sort({ repairId: -1 });
    const lastNumber = lastRepair ? parseInt(lastRepair.repairId.replace('#REP-', '')) : 0;
    const newRepairId = `#REP-${String(lastNumber + 1).padStart(3, '0')}`;

    // Handle parts field - convert string array to object array if needed
    let parts = req.body.parts;
    if (parts && Array.isArray(parts)) {
      parts = parts.map(part => {
        if (typeof part === 'string') {
          return { name: part, quantity: 1, sku: '' };
        }
        return part;
      });
    }

    const repairData = {
      ...req.body,
      parts,
      repairId: newRepairId,
      createdBy: req.user?._id,
    };

    console.log('Creating repair with data:', repairData);
    const repair = new Repair(repairData);
    const savedRepair: IRepair = await repair.save();
    console.log('Repair created successfully:', savedRepair);

    const populatedRepair = await Repair.findById(savedRepair._id)
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    res.status(201).json(populatedRepair);
  } catch (error: any) {
    console.error('Repair creation error in controller:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      errors: error.errors
    });
    res.status(400).json({ message: 'Error creating repair', error: error.message });
  }
};

export const updateRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, device, issue, estimatedCompletion, assignedTo, parts, notes, diagnosis, finalDiagnosis, repairDuration } = req.body;
    const updateData: any = { status, device, issue, estimatedCompletion, assignedTo, parts, notes, diagnosis, finalDiagnosis, repairDuration };

    const repair: IRepair | null = await Repair.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    res.status(200).json(repair);
  } catch (error: any) {
    console.error('Update repair error details:', {
      message: error.message,
      name: error.name,
      code: error.code,
      errors: error.errors,
      stack: error.stack
    });
    res.status(400).json({ message: 'Error updating repair', error: error.message });
  }
};

export const assignRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { assignedTo } = req.body;

    const repair: IRepair | null = await Repair.findByIdAndUpdate(
      req.params.id,
      { 
        assignedTo,
        status: RepairStatus.IN_PROGRESS 
      },
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    res.status(200).json(repair);
  } catch (error) {
    res.status(400).json({ message: 'Error assigning repair', error });
  }
};


export const returnRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const repair: IRepair | null = await Repair.findByIdAndUpdate(
      req.params.id,
      { 
        status: RepairStatus.RETURNED
      },
      { new: true, runValidators: true }
    )
      .populate('clientId', 'name email company')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    res.status(200).json(repair);
  } catch (error) {
    res.status(400).json({ message: 'Error returning repair', error });
  }
};

export const deleteRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const repair: IRepair | null = await Repair.findByIdAndDelete(req.params.id);

    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    res.status(200).json({ message: 'Repair deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting repair', error });
  }
};

export const getRepairStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Repair.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalRepairs = await Repair.countDocuments();
    const completedRepairs = await Repair.countDocuments({ status: RepairStatus.COMPLETED });
    const inProgressRepairs = await Repair.countDocuments({ status: RepairStatus.IN_PROGRESS });

    const avgCompletionTime = await Repair.aggregate([
      {
        $match: {
          status: RepairStatus.COMPLETED,
          depositedAt: { $exists: true },
          actualCompletion: { $exists: true }
        }
      },
      {
        $project: {
          duration: { $subtract: ['$actualCompletion', '$depositedAt'] }
        }
      },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: '$duration' }
        }
      }
    ]);

    res.status(200).json({
      statusStats: stats,
      totalRepairs,
      completedRepairs,
      inProgressRepairs,
      avgCompletionDays: avgCompletionTime[0] ? Math.round(avgCompletionTime[0].avgDuration / (1000 * 60 * 60 * 24) * 10) / 10 : 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching repair statistics', error });
  }
};

export const completeRepair = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id: repairId } = req.params;
    const { 
      finalDiagnosis, 
      repairDuration, 
      hourlyRate, 
      partsUsed, 
      notes 
    } = req.body;

    // Find the repair
    const repair = await Repair.findById(repairId);
    if (!repair) {
      res.status(404).json({ message: 'Repair not found' });
      return;
    }

    // Check if the user is assigned to this repair or has permission
    if (req.user?.role !== 'admin' && req.user?.role !== 'customer_service_manager' && 
        repair.assignedTo?.toString() !== req.user?._id?.toString()) {
      res.status(403).json({ message: 'Not authorized to complete this repair' });
      return;
    }

    // Calculate labor cost
    const laborCost = (repairDuration || 0) * (hourlyRate || repair.hourlyRate || 40);

    // Update repair with completion details
    repair.finalDiagnosis = finalDiagnosis;
    repair.repairDuration = repairDuration;
    repair.hourlyRate = hourlyRate || repair.hourlyRate || 40;
    repair.laborCost = laborCost;
    repair.partsUsed = partsUsed || [];
    repair.notes = notes;
    repair.status = RepairStatus.COMPLETED;
    repair.actualCompletion = new Date();

    await repair.save();

    // Generate invoice automatically
    const Invoice = require('../models/Invoice').default;
    const invoiceId = `INV-${Date.now()}`;
    
    // Calculate parts total
    const partsTotal = (partsUsed || []).reduce((sum: number, part: any) => 
      sum + (part.quantity * part.price), 0);

    const totalAmount = laborCost + partsTotal;

    const invoice = new Invoice({
      invoiceId,
      repairId: repair._id,
      clientId: repair.clientId,
      amount: totalAmount,
      status: 'pending',
      date: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      items: [
        // Labor item
        {
          description: `Labor (${repairDuration} hours)`,
          quantity: repairDuration,
          price: hourlyRate || repair.hourlyRate || 40
        },
        // Parts items
        ...(partsUsed || []).map((part: any) => ({
          description: part.name,
          quantity: part.quantity,
          price: part.price
        }))
      ]
    });

    await invoice.save();

    // Update inventory to reduce stock for parts used
    if (partsUsed && partsUsed.length > 0) {
      const Inventory = require('../models/Inventory').default;
      
      for (const part of partsUsed) {
        await Inventory.findOneAndUpdate(
          { sku: part.sku },
          { $inc: { quantity: -part.quantity } },
          { new: true }
        );
      }
    }

    res.status(200).json({
      message: 'Repair completed and invoice generated',
      repair,
      invoice
    });
  } catch (error) {
    console.error('Complete repair error:', error);
    res.status(500).json({ message: 'Error completing repair', error });
  }
};
