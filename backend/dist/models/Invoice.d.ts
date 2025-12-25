import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IInvoice, {}, {}, {}, mongoose.Document<unknown, {}, IInvoice, {}, mongoose.DefaultSchemaOptions> & IInvoice & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any, IInvoice>;
export default _default;
//# sourceMappingURL=Invoice.d.ts.map