import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IClient, {}, {}, {}, mongoose.Document<unknown, {}, IClient, {}, mongoose.DefaultSchemaOptions> & IClient & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any, IClient>;
export default _default;
//# sourceMappingURL=Client.d.ts.map