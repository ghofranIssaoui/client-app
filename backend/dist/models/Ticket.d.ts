import mongoose, { Document } from 'mongoose';
export declare enum TicketStatus {
    OPEN = "open",
    IN_PROGRESS = "in_progress",
    PENDING_CUSTOMER = "pending_customer",
    RESOLVED = "resolved",
    CLOSED = "closed"
}
export declare enum TicketPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    URGENT = "urgent"
}
export declare enum TicketCategory {
    TECHNICAL = "technical",
    BILLING = "billing",
    ACCOUNT = "account",
    GENERAL = "general"
}
export interface ITicket extends Document {
    title: string;
    description: string;
    clientId: mongoose.Types.ObjectId;
    assignedTo?: mongoose.Types.ObjectId;
    createdBy: mongoose.Types.ObjectId;
    status: TicketStatus;
    priority: TicketPriority;
    category: TicketCategory;
    tags: string[];
    attachments: string[];
    resolution?: string;
    resolvedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ITicket, {}, {}, {}, mongoose.Document<unknown, {}, ITicket, {}, mongoose.DefaultSchemaOptions> & ITicket & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any, ITicket>;
export default _default;
//# sourceMappingURL=Ticket.d.ts.map