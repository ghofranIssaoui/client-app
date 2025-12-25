import mongoose, { Document, Schema } from 'mongoose';

export interface IInvoice extends Document {
  invoiceId: string;
  repairId?: string;
  clientId: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  date: Date;
  dueDate: Date;
  items: Array<{
    description: string;
    quantity: number;
    price: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema: Schema = new Schema({
  invoiceId: {
    type: String,
    required: [true, 'Invoice ID is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  repairId: {
    type: String,
    required: false,
    trim: true,
  },
  clientId: {
    type: String,
    required: [true, 'Client ID is required'],
    ref: 'Client',
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative'],
  },
  status: {
    type: String,
    required: [true, 'Status is required'],
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending',
  },
  date: {
    type: Date,
    required: [true, 'Invoice date is required'],
    default: Date.now,
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  items: [{
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Item quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    price: {
      type: Number,
      required: [true, 'Item price is required'],
      min: [0, 'Price cannot be negative'],
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
InvoiceSchema.index({ invoiceId: 1 });
InvoiceSchema.index({ clientId: 1 });
InvoiceSchema.index({ status: 1 });
InvoiceSchema.index({ date: -1 });

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);
