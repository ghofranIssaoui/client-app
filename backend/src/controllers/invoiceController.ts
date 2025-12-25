import { Request, Response } from 'express';
import Invoice, { IInvoice } from '../models/Invoice';
import { AuthRequest } from '../middleware/auth';
import { sendInvoiceEmail as sendEmailService } from '../services/emailService';

export const getInvoices = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const invoices: IInvoice[] = await Invoice.find().sort({ date: -1 });
    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching invoices', error });
  }
};

export const getInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const invoice: IInvoice | null = await Invoice.findOne({ invoiceId: req.params.id });
    
    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    
    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching invoice', error });
  }
};

export const createInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Generate invoice ID
    const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
    const lastNumber = lastInvoice ? parseInt(lastInvoice.invoiceId.replace('#INV-', '')) : 0;
    const invoiceId = `#INV-${String(lastNumber + 1).padStart(3, '0')}`;
    
    const invoiceData = {
      ...req.body,
      invoiceId,
      // Only include repairId if it's provided and not empty
      ...(req.body.repairId && req.body.repairId !== '' ? { repairId: req.body.repairId } : {}),
    };
    
    const invoice = new Invoice(invoiceData);
    const savedInvoice: IInvoice = await invoice.save();
    res.status(201).json(savedInvoice);
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Invoice ID already exists' });
    } else {
      console.error('Invoice creation error:', error);
      res.status(400).json({ message: 'Error creating invoice', error: error.message });
    }
  }
};

export const updateInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const invoice: IInvoice | null = await Invoice.findOneAndUpdate(
      { invoiceId: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    
    res.status(200).json(invoice);
  } catch (error) {
    res.status(400).json({ message: 'Error updating invoice', error });
  }
};

export const deleteInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const invoice: IInvoice | null = await Invoice.findOneAndDelete({ invoiceId: req.params.id });
    
    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }
    
    res.status(200).json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting invoice', error });
  }
};

export const getInvoiceStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Invoice.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
          pendingAmount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, '$amount', 0] } },
          paidAmount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
          overdueAmount: { $sum: { $cond: [{ $eq: ['$status', 'overdue'] }, '$amount', 0] } },
          pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
          overdueCount: { $sum: { $cond: [{ $eq: ['$status', 'overdue'] }, 1, 0] } },
        }
      }
    ]);

    const result = stats[0] || {
      totalRevenue: 0,
      pendingAmount: 0,
      paidAmount: 0,
      overdueAmount: 0,
      pendingCount: 0,
      paidCount: 0,
      overdueCount: 0,
    };

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching invoice stats', error });
  }
};

export const sendInvoiceEmail = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('=== BACKEND EMAIL DEBUG ===')
    console.log('Request params:', req.params)
    console.log('Request body:', req.body)
    
    const { id } = req.params;
    const { clientEmail, clientName } = req.body;

    console.log('Invoice ID from params:', id)
    console.log('Client Email:', clientEmail)
    console.log('Client Name:', clientName)

    // Find the invoice
    console.log('Looking for invoice with ID:', id)
    const invoice: IInvoice | null = await Invoice.findOne({ invoiceId: id });
    
    if (!invoice) {
      console.log('Invoice not found!')
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    console.log('Invoice found:', invoice.invoiceId)
    console.log('Calling email service...')

    // Send email
    const result = await sendEmailService(clientEmail, clientName, invoice);
    
    console.log('Email service result:', result)
    
    res.status(200).json({ 
      message: 'Invoice sent successfully', 
      messageId: result.messageId 
    });
  } catch (error) {
    console.error('=== BACKEND EMAIL ERROR ===')
    console.error('Error details:', error)
    res.status(500).json({ 
      message: 'Error sending invoice email', 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
