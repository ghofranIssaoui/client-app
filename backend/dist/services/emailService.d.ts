export declare const sendInvoiceEmail: (clientEmail: string, clientName: string, invoiceData: any) => Promise<{
    success: boolean;
    messageId: string;
}>;
export declare const testEmailConfig: () => Promise<{
    success: boolean;
    message: string;
}>;
//# sourceMappingURL=emailService.d.ts.map