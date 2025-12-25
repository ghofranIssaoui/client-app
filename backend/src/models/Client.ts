import mongoose, { Document, Schema } from 'mongoose';

export interface IClient extends Document {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  deviceType?: string;
  deviceBrand?: string;
  deviceModel?: string;
  serialNumber?: string;
  symptoms?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, 'Client name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  company: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  deviceType: {
    type: String,
    trim: true,
  },
  deviceBrand: {
    type: String,
    trim: true,
  },
  deviceModel: {
    type: String,
    trim: true,
  },
  serialNumber: {
    type: String,
    trim: true,
  },
  symptoms: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

export default mongoose.model<IClient>('Client', ClientSchema);
