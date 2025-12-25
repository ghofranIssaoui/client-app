import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IInventory, {}, {}, {}, mongoose.Document<unknown, {}, IInventory, {}, mongoose.DefaultSchemaOptions> & IInventory & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any, IInventory>;
export default _default;
//# sourceMappingURL=Inventory.d.ts.map