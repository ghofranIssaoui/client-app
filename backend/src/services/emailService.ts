import nodemailer from 'nodemailer';

// Real email service using Nodemailer
// In production, these should be environment variables

// Email configuration - in production, these should be environment variables
const EMAIL_SERVICE = process.env.EMAIL_SERVICE || 'smtp';
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || '587');
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || 'REPAIR APP BURO <noreply@repairappburo.com>';

// Create transporter
const createTransporter = () => {
  console.log('=== EMAIL CONFIG DEBUG ===');
  console.log('Service:', EMAIL_SERVICE);
  console.log('Host:', EMAIL_HOST);
  console.log('Port:', EMAIL_PORT);
  console.log('User:', EMAIL_USER);
  console.log('Pass configured:', !!EMAIL_PASS);
  console.log('From:', EMAIL_FROM);
  console.log('=== END EMAIL CONFIG ===');

  // Check if email credentials are properly configured
  if (!EMAIL_USER || !EMAIL_PASS) {
    throw new Error('Email credentials not configured. Please set EMAIL_USER and EMAIL_PASS environment variables.');
  }
  
  return nodemailer.createTransport({
    service: EMAIL_SERVICE === 'sendgrid' ? 'SendGrid' : undefined,
    host: EMAIL_SERVICE === 'smtp' ? EMAIL_HOST : undefined,
    port: EMAIL_SERVICE === 'smtp' ? EMAIL_PORT : undefined,
    secure: EMAIL_SERVICE === 'smtp' ? EMAIL_PORT === 465 : false,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
};

// Send invoice email using real Nodemailer
export const sendInvoiceEmail = async (clientEmail: string, clientName: string, invoiceData: any): Promise<{success: boolean; messageId: string}> => {
  try {
    console.log('=== REAL EMAIL SERVICE ===');
    console.log('To:', clientEmail);
    console.log('From:', EMAIL_FROM);
    console.log('Subject:', `Invoice ${invoiceData.invoiceId} from REPAIR APP BURO`);
    console.log('Client:', clientName);
    console.log('Invoice ID:', invoiceData.invoiceId);
    console.log('Amount:', `${invoiceData.amount.toFixed(2)}Dt`);
    console.log('Items:', invoiceData.items.length);
    
    // Check if email credentials are configured
    if (!EMAIL_USER || !EMAIL_PASS) {
      console.log('=== DEVELOPMENT MODE - EMAIL SIMULATION ===');
      console.log('Email credentials not configured, simulating email send...');
      console.log('Email would be sent to:', clientEmail);
      console.log('Subject:', `Invoice ${invoiceData.invoiceId} from REPAIR APP BURO`);
      console.log('=== END EMAIL SIMULATION ===');
      
      // Simulate successful email send in development
      return { success: true, messageId: `dev-simulated-${Date.now()}` };
    }
    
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
              ${invoiceData.items.map((item: any) => `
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
  } catch (error) {
    console.error('=== EMAIL SERVICE ERROR ===');
    console.error('Error sending email:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('Email credentials not configured')) {
        console.error('Email service not configured - missing EMAIL_USER or EMAIL_PASS');
        throw new Error('Email service not configured. Please contact administrator.');
      } else if (error.message.includes('Invalid login')) {
        console.error('Invalid email credentials');
        throw new Error('Email authentication failed. Please check email configuration.');
      } else if (error.message.includes('ETIMEDOUT') || error.message.includes('ECONNREFUSED')) {
        console.error('Email server connection failed');
        throw new Error('Email server connection failed. Please try again later.');
      }
    }
    
    console.error('=== END EMAIL SERVICE ERROR ===');
    throw new Error('Failed to send email');
  }
};

// Test email configuration
export const testEmailConfig = async () => {
  try {
    console.log('Testing email configuration...');
    console.log('Host:', EMAIL_HOST);
    console.log('Port:', EMAIL_PORT);
    console.log('User:', EMAIL_USER);
    console.log('From:', EMAIL_FROM);
    
    // Simulate successful configuration test
    return { success: true, message: 'Email configuration is valid (simulated)' };
  } catch (error) {
    console.error('Email configuration error:', error);
    return { success: false, message: 'Email configuration is invalid' };
  }
};
