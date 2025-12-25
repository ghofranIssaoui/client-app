"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testEmailConfig = exports.sendInvoiceEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
// Real email service using Nodemailer
// In production, these should be environment variables
// Email configuration - in production, these should be environment variables
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || '587');
const EMAIL_USER = process.env.EMAIL_USER || 'your-email@gmail.com';
const EMAIL_PASS = process.env.EMAIL_PASS || 'your-app-password';
const EMAIL_FROM = process.env.EMAIL_FROM || 'REPAIR APP BURO <noreply@repairappburo.com>';
// Create transporter
const createTransporter = () => {
    console.log('=== EMAIL CONFIG DEBUG ===');
    console.log('Host:', EMAIL_HOST);
    console.log('Port:', EMAIL_PORT);
    console.log('User:', EMAIL_USER);
    console.log('Pass length:', EMAIL_PASS.length);
    console.log('From:', EMAIL_FROM);
    console.log('=== END EMAIL CONFIG ===');
    return nodemailer_1.default.createTransport({
        host: EMAIL_HOST,
        port: EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
        },
    });
};
// Send invoice email using real Nodemailer
const sendInvoiceEmail = async (clientEmail, clientName, invoiceData) => {
    try {
        console.log('=== REAL EMAIL SERVICE ===');
        console.log('To:', clientEmail);
        console.log('From:', EMAIL_FROM);
        console.log('Subject:', `Invoice ${invoiceData.invoiceId} from REPAIR APP BURO`);
        console.log('Client:', clientName);
        console.log('Invoice ID:', invoiceData.invoiceId);
        console.log('Amount:', `${invoiceData.amount.toFixed(2)}Dt`);
        console.log('Items:', invoiceData.items.length);
        // Create email content
        const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="color: #333; margin: 0;">REPAIR APP BURO</h1>
          <p style="margin: 5px 0;">Service Invoice</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2 style="color: #333;">Dear ${clientName},</h2>
          <p style="color: #666; line-height: 1.6;">
            Please find your invoice details below for the repair services provided.
          </p>
        </div>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 5px; margin-bottom: 30px;">
          <h3 style="color: #333; margin-top: 0;">Invoice Details:</h3>
          <p style="margin: 5px 0;"><strong>Invoice Number:</strong> ${invoiceData.invoiceId}</p>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(invoiceData.date).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Due Date:</strong> ${new Date(invoiceData.dueDate).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> ${invoiceData.status.toUpperCase()}</p>
          <p style="margin: 5px 0;"><strong>Total Amount:</strong> ${invoiceData.amount.toFixed(2)}Dt</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #333;">Services Provided:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f0f0f0;">
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Description</th>
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Quantity</th>
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Price</th>
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoiceData.items.map((item) => `
                <tr>
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.description}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.quantity}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.price.toFixed(2)}Dt</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${(item.quantity * item.price).toFixed(2)}Dt</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div style="text-align: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd;">
          <p style="color: #666; font-size: 12px;">Thank you for your business!</p>
          <p style="color: #666; font-size: 12px;">REPAIR APP BURO - Professional Repair Services</p>
        </div>
      </div>
    `;
        // Create transporter and send real email
        const transporter = createTransporter();
        const mailOptions = {
            from: EMAIL_FROM,
            to: clientEmail,
            subject: `Invoice ${invoiceData.invoiceId} from REPAIR APP BURO`,
            html: emailContent,
        };
        console.log('Sending real email to:', clientEmail);
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        console.log('=== END REAL EMAIL SERVICE ===');
        return { success: true, messageId: info.messageId };
    }
    catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Failed to send email');
    }
};
exports.sendInvoiceEmail = sendInvoiceEmail;
// Test email configuration
const testEmailConfig = async () => {
    try {
        console.log('Testing email configuration...');
        console.log('Host:', EMAIL_HOST);
        console.log('Port:', EMAIL_PORT);
        console.log('User:', EMAIL_USER);
        console.log('From:', EMAIL_FROM);
        // Simulate successful configuration test
        return { success: true, message: 'Email configuration is valid (simulated)' };
    }
    catch (error) {
        console.error('Email configuration error:', error);
        return { success: false, message: 'Email configuration is invalid' };
    }
};
exports.testEmailConfig = testEmailConfig;
//# sourceMappingURL=emailService.js.map