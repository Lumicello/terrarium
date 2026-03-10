/**
 * Email Service for Terrarium Git Platform
 * 
 * Handles all email sending with templates for:
 * - Email verification (signup)
 * - Password reset
 * - 2FA setup
 * - Security notifications
 * 
 * SMTP configuration loaded from environment via Infisical:
 * - TERRARIUM_SMTP_HOST
 * - TERRARIUM_SMTP_PORT
 * - TERRARIUM_SMTP_USER
 * - TERRARIUM_SMTP_PASS
 * - TERRARIUM_SMTP_FROM
 */

const nodemailer = require('nodemailer');
const Database = require('better-sqlite3');
const path = require('path');

// Email queue database for logging and retry
const dbPath = path.join(__dirname, '../state/email-queue.db');
const db = new Database(dbPath);

// Initialize email queue table
db.exec(`
  CREATE TABLE IF NOT EXISTS email_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    template TEXT NOT NULL,
    template_data TEXT,
    sent_at INTEGER,
    error TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  )
`);

// Create transporter with SMTP config from env
function createTransporter() {
  const config = {
    host: process.env.TERRARIUM_SMTP_HOST || 'localhost',
    port: parseInt(process.env.TERRARIUM_SMTP_PORT || '1025', 10),
    secure: process.env.TERRARIUM_SMTP_SECURE === 'true',
    auth: null
  };

  // Only add auth if credentials are provided
  if (process.env.TERRARIUM_SMTP_USER && process.env.TERRARIUM_SMTP_PASS) {
    config.auth = {
      user: process.env.TERRARIUM_SMTP_USER,
      pass: process.env.TERRARIUM_SMTP_PASS
    };
  }

  return nodemailer.createTransporter(config);
}

// Email templates
const templates = {
  verifyEmail: (data) => ({
    subject: 'Verify your email address',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #24292f;">Verify your email address</h2>
        <p>Hi ${data.username},</p>
        <p>Thanks for signing up! Please verify your email address by clicking the link below:</p>
        <p style="margin: 30px 0;">
          <a href="${data.verifyUrl}" style="background: #2da44e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Verify Email Address
          </a>
        </p>
        <p style="color: #57606a; font-size: 14px;">
          Or copy and paste this link into your browser:<br>
          <a href="${data.verifyUrl}" style="color: #0969da;">${data.verifyUrl}</a>
        </p>
        <p style="color: #57606a; font-size: 14px;">
          This link will expire in 24 hours. If you didn't sign up for this account, you can safely ignore this email.
        </p>
      </div>
    `,
    text: `
Hi ${data.username},

Thanks for signing up! Please verify your email address by visiting:

${data.verifyUrl}

This link will expire in 24 hours. If you didn't sign up for this account, you can safely ignore this email.
    `.trim()
  }),

  resetPassword: (data) => ({
    subject: 'Reset your password',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #24292f;">Reset your password</h2>
        <p>Hi ${data.username},</p>
        <p>We received a request to reset your password. Click the link below to create a new password:</p>
        <p style="margin: 30px 0;">
          <a href="${data.resetUrl}" style="background: #2da44e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p style="color: #57606a; font-size: 14px;">
          Or copy and paste this link into your browser:<br>
          <a href="${data.resetUrl}" style="color: #0969da;">${data.resetUrl}</a>
        </p>
        <p style="color: #57606a; font-size: 14px;">
          This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
    text: `
Hi ${data.username},

We received a request to reset your password. Visit this link to create a new password:

${data.resetUrl}

This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
    `.trim()
  }),

  twoFactorEnabled: (data) => ({
    subject: 'Two-factor authentication enabled',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #24292f;">Two-factor authentication enabled</h2>
        <p>Hi ${data.username},</p>
        <p>Two-factor authentication has been successfully enabled on your account.</p>
        <p style="background: #ddf4ff; border-left: 3px solid #0969da; padding: 16px; margin: 20px 0;">
          <strong>Recovery Codes</strong><br>
          Save these recovery codes in a safe place. You can use them to access your account if you lose your authenticator device.
        </p>
        <div style="background: #f6f8fa; padding: 16px; border-radius: 6px; font-family: 'Monaco', monospace; font-size: 13px;">
          ${data.recoveryCodes.map(code => `<div style="margin: 4px 0;">${code}</div>`).join('')}
        </div>
        <p style="color: #57606a; font-size: 14px; margin-top: 20px;">
          If you didn't enable two-factor authentication, please secure your account immediately.
        </p>
      </div>
    `,
    text: `
Hi ${data.username},

Two-factor authentication has been successfully enabled on your account.

Recovery Codes (save these in a safe place):

${data.recoveryCodes.join('\n')}

You can use these codes to access your account if you lose your authenticator device.

If you didn't enable two-factor authentication, please secure your account immediately.
    `.trim()
  }),

  securityAlert: (data) => ({
    subject: `Security alert: ${data.action}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #24292f;">Security alert</h2>
        <p>Hi ${data.username},</p>
        <p>We detected the following security-related activity on your account:</p>
        <div style="background: #fff8c5; border-left: 3px solid #9a6700; padding: 16px; margin: 20px 0;">
          <strong>${data.action}</strong><br>
          <span style="color: #57606a; font-size: 14px;">${data.timestamp}</span>
        </div>
        ${data.details ? `<p>${data.details}</p>` : ''}
        <p style="color: #57606a; font-size: 14px;">
          If this was you, you can safely ignore this email. If you didn't perform this action, please secure your account immediately.
        </p>
      </div>
    `,
    text: `
Hi ${data.username},

We detected the following security-related activity on your account:

${data.action}
${data.timestamp}

${data.details || ''}

If this was you, you can safely ignore this email. If you didn't perform this action, please secure your account immediately.
    `.trim()
  })
};

/**
 * Send an email using a template
 * @param {string} to - Recipient email address
 * @param {string} templateName - Template name (verifyEmail, resetPassword, etc)
 * @param {object} templateData - Data to populate the template
 * @returns {Promise<object>} Result with success status
 */
async function sendEmail(to, templateName, templateData) {
  // Log to queue
  const queueStmt = db.prepare(`
    INSERT INTO email_queue (to_email, subject, template, template_data)
    VALUES (?, ?, ?, ?)
  `);
  const queueResult = queueStmt.run(
    to,
    templates[templateName]?.(templateData).subject || 'Email',
    templateName,
    JSON.stringify(templateData)
  );
  const queueId = queueResult.lastInsertRowid;

  try {
    const template = templates[templateName];
    if (!template) {
      throw new Error(`Unknown template: ${templateName}`);
    }

    const { subject, html, text } = template(templateData);
    const transporter = createTransporter();

    const info = await transporter.sendMail({
      from: process.env.TERRARIUM_SMTP_FROM || 'noreply@terrarium.test',
      to,
      subject,
      html,
      text
    });

    // Mark as sent
    db.prepare('UPDATE email_queue SET sent_at = ? WHERE id = ?')
      .run(Math.floor(Date.now() / 1000), queueId);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Log error
    db.prepare('UPDATE email_queue SET error = ? WHERE id = ?')
      .run(error.message, queueId);

    console.error('Email send failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get email queue history (for debugging/monitoring)
 * @param {number} limit - Maximum number of records to return
 * @returns {array} Email queue records
 */
function getEmailHistory(limit = 50) {
  return db.prepare(`
    SELECT * FROM email_queue
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);
}

module.exports = {
  sendEmail,
  getEmailHistory,
  templates
};
