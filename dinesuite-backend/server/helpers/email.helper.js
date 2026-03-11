// helpers/email.helper.js
const nodemailer = require('nodemailer');

// Create a transporter object using SMTP transport
// You need to set these environment variables in your .env file
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Sends an email with a PDF attachment.
 * @param {string} to - The recipient's email address.
 * @param {string} subject - The subject of the email.
 * @param {string} text - The plain text body of the email.
 * @param {Buffer} pdfAttachment - The PDF data as a Buffer.
 * @param {string} attachmentFilename - The desired filename for the PDF attachment.
 * @returns {Promise<void>}
 */
async function sendEmailWithAttachment(to, subject, text, pdfAttachment, attachmentFilename) {
  try {
    const mailOptions = {
      from: `"Dine Suite Billing" <${process.env.SMTP_FROM_EMAIL}>`,
      to: to,
      subject: subject,
      text: text,
      attachments: [
        {
          filename: attachmentFilename,
          content: pdfAttachment,
          contentType: 'application/pdf',
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('EMAIL_HELPER: Message sent: %s', info.messageId);
  } catch (error) {
    console.error('EMAIL_HELPER: Error sending email:', error);
    // Re-throw the error so the calling function knows about the failure.
    throw error;
  }
}

/**
 * Sends an OTP email.
 * @param {string} to - The recipient's email address.
 * @param {string} otp - The One-Time Password.
 * @returns {Promise<void>}
 */
async function sendOtpEmail(to, otp) {
  try {
    const mailOptions = {
      from: `"Dine Suite Verification" <${process.env.SMTP_FROM_EMAIL}>`,
      to: to,
      subject: 'Your OTP for Email Verification',
      text: `Your OTP is: ${otp}`,
      html: `<b>Your OTP is: ${otp}</b>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('EMAIL_HELPER: OTP Email sent: %s', info.messageId);
  } catch (error) {
    console.error('EMAIL_HELPER: Error sending OTP email:', error);
    throw error;
  }
}

/**
 * Sends a welcome email to a new user.
 * @param {string} to - The recipient's email address.
 * @param {string} name - The user's full name.
 * @returns {Promise<void>}
 */
async function sendWelcomeEmail(to, name) {
  try {
    const mailOptions = {
      from: `"Dine Suite" <${process.env.SMTP_FROM_EMAIL}>`,
      to: to,
      subject: 'Welcome to Dine Suite!',
      text: `Hi ${name},\n\nWelcome to Dine Suite! Your account has been created successfully. You can now log in to the portal.\n\nThanks,\nThe Dine Suite Team`,
      html: `<p>Hi ${name},</p><p>Welcome to Dine Suite! Your account has been created successfully. You can now log in to the portal.</p><p>Thanks,<br>The Dine Suite Team</p>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('EMAIL_HELPER: Welcome Email sent: %s', info.messageId);
  } catch (error) {
    console.error('EMAIL_HELPER: Error sending welcome email:', error);
    // We don't re-throw here because the registration itself was successful.
    // We just log the error.
  }
}


module.exports = { sendEmailWithAttachment, sendOtpEmail, sendWelcomeEmail };