import mongoose, { Document, Schema } from 'mongoose';

export interface IInventory extends Document {
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  price: number;
  supplier: string;
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Parts', 'Supplies', 'Consumables', 'Accessories'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
    default: 0,
  },
  minStock: {
    type: Number,
    required: [true, 'Minimum stock is required'],
    min: [0, 'Minimum stock cannot be negative'],
    default: 0,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  supplier: {
    type: String,
    required: [true, 'Supplier is required'],
    trim: true,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
InventorySchema.index({ sku: 1 });
InventorySchema.index({ category: 1 });
InventorySchema.index({ quantity: 1 });

export default mongoose.model<IInventory>('Inventory', InventorySchema);
