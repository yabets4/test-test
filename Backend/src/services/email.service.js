/**
 * email.service.js
 * Lightweight email sender that uses nodemailer with SMTP settings from .env.
 * Falls back to Ethereal (catch-all test SMTP) if no SMTP config is provided,
 * so the app starts correctly in development without any email setup.
 */
import nodemailer from 'nodemailer';

let _transporter = null;

async function getTransporter() {
    if (_transporter) return _transporter;

    if (process.env.SMTP_HOST) {
        // Production / staging SMTP (SendGrid, Mailgun, AWS SES, etc.)
        _transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: process.env.SMTP_SECURE === 'true',   // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    } else {
        // Development fallback: Ethereal (messages captured at https://ethereal.email)
        const testAccount = await nodemailer.createTestAccount();
        _transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: { user: testAccount.user, pass: testAccount.pass },
        });
        console.warn(
            '[EmailService] No SMTP_HOST set. Using Ethereal test account:',
            testAccount.user,
            '— Preview at https://ethereal.email'
        );
    }

    return _transporter;
}

/**
 * Send a generic email.
 * @param {{ to, subject, html, text }} options
 */
export async function sendEmail({ to, subject, html, text }) {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || '"ERP Platform" <no-reply@erp.local>',
        to,
        subject,
        html,
        text,
    });

    if (process.env.NODE_ENV !== 'production') {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) console.log('[EmailService] Preview URL:', previewUrl);
    }

    return info;
}

/**
 * Send a password reset email with a secure link.
 */
export async function sendPasswordResetEmail(to, resetToken, companyId = null) {
    const baseUrl = process.env.ERP_ORIGIN || 'http://localhost:5174';
    const link = `${baseUrl}/reset-password?token=${resetToken}${companyId ? `&company=${companyId}` : ''}`;

    return sendEmail({
        to,
        subject: 'Reset Your Password — ERP Platform',
        html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:32px;">
        <h2 style="color:#1a1a2e;">Password Reset Request</h2>
        <p>You requested a password reset. Click the button below to set a new password.
           This link expires in <strong>1 hour</strong>.</p>
        <a href="${link}"
           style="display:inline-block;background:#6366f1;color:#fff;padding:12px 24px;
                  border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">
          Reset Password
        </a>
        <p style="color:#666;font-size:13px;">
          If you didn't request this, you can safely ignore this email.
          Your password will not change unless you click the link above.
        </p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
        <p style="color:#999;font-size:12px;">
          If the button doesn't work, copy this URL into your browser:<br>
          <a href="${link}">${link}</a>
        </p>
      </div>
    `,
        text: `Reset your password here (expires in 1 hour):\n${link}`,
    });
}

/**
 * Send a subscription expiry warning email.
 */
export async function sendSubscriptionWarningEmail(to, companyName, daysLeft) {
    return sendEmail({
        to,
        subject: `Subscription Expiring in ${daysLeft} Day${daysLeft !== 1 ? 's' : ''} — ${companyName}`,
        html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:32px;">
        <h2 style="color:#1a1a2e;">Subscription Expiry Warning</h2>
        <p>Your subscription for <strong>${companyName}</strong> will expire in 
           <strong>${daysLeft} day${daysLeft !== 1 ? 's' : ''}</strong>.</p>
        <p>Please renew your subscription to avoid service interruption.</p>
        <a href="${process.env.ERP_ORIGIN || 'http://localhost:5174'}/settings/subscription"
           style="display:inline-block;background:#f59e0b;color:#fff;padding:12px 24px;
                  border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">
          Renew Subscription
        </a>
      </div>
    `,
        text: `Your subscription for ${companyName} expires in ${daysLeft} day(s). Please renew.`,
    });
}
