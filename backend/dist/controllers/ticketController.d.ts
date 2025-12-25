import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const getTickets: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const assignTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const closeTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteTicket: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getTicketStats: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=ticketController.d.ts.map