import mongoose, { Document, Schema } from 'mongoose';

export enum RepairStatus {
  DEPOSITED = 'deposited',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  RETURNED = 'returned'
}

export interface IRepair extends Document {
  repairId: string;
  clientId: mongoose.Types.ObjectId;
  device: string;
  issue: string;
  status: RepairStatus;
  depositedAt: Date;
  estimatedCompletion?: Date;
  actualCompletion?: Date;
  assignedTo?: mongoose.Types.ObjectId;
  parts: Array<{name: string, quantity: number, sku: string}> | string[];
  diagnosis?: string;
  finalDiagnosis?: string;
  repairDuration?: number;
  hourlyRate?: number;
  laborCost?: number;
  partsUsed?: Array<{name: string, quantity: number, sku: string, price: number}>;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const RepairSchema: Schema = new Schema({
  repairId: {
    type: String,
    required: [true, 'Repair ID is required'],
    unique: true,
    trim: true,
  },
  clientId: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client is required'],
  },
  device: {
    type: String,
    required: [true, 'Device is required'],
    trim: true,
  },
  issue: {
    type: String,
    required: [true, 'Issue description is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: Object.values(RepairStatus),
    default: RepairStatus.DEPOSITED,
  },
  depositedAt: {
    type: Date,
    required: [true, 'Deposit date is required'],
    default: Date.now,
  },
  estimatedCompletion: {
    type: Date,
  },
  actualCompletion: {
    type: Date,
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  parts: [{
    name: { type: String, trim: true },
    quantity: { type: Number, min: 1 },
    sku: { type: String, trim: true }
  }],
  diagnosis: {
    type: String,
    trim: true,
  },
  finalDiagnosis: {
    type: String,
    trim: true,
  },
  repairDuration: {
    type: Number,
    min: 0,
  },
  hourlyRate: {
    type: Number,
    min: 0,
    default: 40, // Default hourly rate in Dt
  },
  laborCost: {
    type: Number,
    min: 0,
  },
  partsUsed: [{
    name: { type: String, trim: true, required: true },
    quantity: { type: Number, min: 1, required: true },
    sku: { type: String, trim: true, required: true },
    price: { type: Number, min: 0, required: true }
  }],
  notes: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by is required'],
  },
}, {
  timestamps: true,
});

RepairSchema.pre('save', function() {
  if (this.isModified('status') && this.status === RepairStatus.COMPLETED) {
    this.actualCompletion = new Date();
  }
});

RepairSchema.index({ repairId: 1 });
RepairSchema.index({ clientId: 1, status: 1 });
RepairSchema.index({ assignedTo: 1, status: 1 });
RepairSchema.index({ status: 1, depositedAt: -1 });

export default mongoose.model<IRepair>('Repair', RepairSchema);
