const sgMail = require('@sendgrid/mail');

// Set SendGrid API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Send OTP email to user
 * @param {string} email - Recipient email
 * @param {string} name - Recipient name
 * @param {string} otp - OTP code
 * @returns {Promise}
 */
const sendOTPEmail = async (email, name, otp) => {
  const msg = {
    to: email,
    from: process.env.SENDGRID_FROM_EMAIL || 'tmangukiya48@gmail.com',
    subject: 'Email Verification OTP - JWL E-commerce',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f4f4f4; padding: 20px; border-radius: 5px;">
          <h2 style="color: #333; text-align: center;">Email Verification</h2>
          <p>Hello ${name},</p>
          <p>Thank you for registering with JWL E-commerce. Please use the following OTP to verify your email address:</p>
          <div style="background-color: #fff; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px; margin: 0;">${otp}</h1>
          </div>
          <p>This OTP will expire in 10 minutes.</p>
          <p>If you didn't request this verification, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated email, please do not reply.</p>
        </div>
      </body>
      </html>
    `,
    text: `
      Email Verification - JWL E-commerce
      
      Hello ${name},
      
      Thank you for registering with JWL E-commerce. Please use the following OTP to verify your email address:
      
      OTP: ${otp}
      
      This OTP will expire in 10 minutes.
      
      If you didn't request this verification, please ignore this email.
    `
  };

  try {
    await sgMail.send(msg);
    return { success: true };
  } catch (error) {
    console.error('SendGrid Error:', error);
    if (error.response) {
      console.error('SendGrid Error Response:', error.response.body);
    }
    throw new Error('Failed to send email. Please try again later.');
  }
};

/**
 * Send password reset OTP email to user
 * @param {string} email - Recipient email
 * @param {string} name - Recipient name
 * @param {string} otp - OTP code
 * @returns {Promise}
 */
const sendPasswordResetOTP = async (email, name, otp) => {
  const msg = {
    to: email,
    from: process.env.SENDGRID_FROM_EMAIL || 'tmangukiya48@gmail.com',
    subject: 'Password Reset OTP - JWL E-commerce',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f4f4f4; padding: 20px; border-radius: 5px;">
          <h2 style="color: #333; text-align: center;">Password Reset Request</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset your password. Please use the following OTP to reset your password:</p>
          <div style="background-color: #fff; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h1 style="color: #dc3545; font-size: 32px; letter-spacing: 5px; margin: 0;">${otp}</h1>
          </div>
          <p>This OTP will expire in 10 minutes.</p>
          <p><strong>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</strong></p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated email, please do not reply.</p>
        </div>
      </body>
      </html>
    `,
    text: `
      Password Reset - JWL E-commerce
      
      Hello ${name},
      
      We received a request to reset your password. Please use the following OTP to reset your password:
      
      OTP: ${otp}
      
      This OTP will expire in 10 minutes.
      
      If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
    `
  };

  try {
    await sgMail.send(msg);
    return { success: true };
  } catch (error) {
    console.error('SendGrid Error:', error);
    if (error.response) {
      console.error('SendGrid Error Response:', error.response.body);
    }
    throw new Error('Failed to send email. Please try again later.');
  }
};

/**
 * Generate a 6-digit OTP
 * @returns {string}
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = {
  sendOTPEmail,
  sendPasswordResetOTP,
  generateOTP
};

