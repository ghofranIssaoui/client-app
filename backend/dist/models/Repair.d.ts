import mongoose, { Document } from 'mongoose';
export declare enum RepairStatus {
    DEPOSITED = "deposited",
    IN_PROGRESS = "in-progress",
    COMPLETED = "completed",
    RETURNED = "returned"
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
    parts: Array<{
        name: string;
        quantity: number;
        sku: string;
    }> | string[];
    diagnosis?: string;
    finalDiagnosis?: string;
    repairDuration?: number;
    hourlyRate?: number;
    laborCost?: number;
    partsUsed?: Array<{
        name: string;
        quantity: number;
        sku: string;
        price: number;
    }>;
    notes?: string;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IRepair, {}, {}, {}, mongoose.Document<unknown, {}, IRepair, {}, mongoose.DefaultSchemaOptions> & IRepair & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any, IRepair>;
export default _default;
//# sourceMappingURL=Repair.d.ts.map