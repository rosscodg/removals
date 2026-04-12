import { Resend } from 'resend';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function getFromEmail() {
  return process.env.FROM_EMAIL || 'noreply@movecompare.co.uk';
}

function getAppName() {
  return process.env.NEXT_PUBLIC_APP_NAME || 'MoveFox';
}

function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'https://movecompare.co.uk';
}

/** Returns true when Resend is properly configured (not a placeholder key) */
export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY;
  return !!key && key !== 're_placeholder' && key.startsWith('re_');
}

// ─── Lead confirmation email (sent to the mover) ─────────────────────────────

export async function sendLeadConfirmation(to: string, leadId: string) {
  const trackUrl = `${getAppUrl()}/get-quotes/confirmation?lead=${leadId}&email=${encodeURIComponent(to)}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:#1e3a5f;padding:24px 32px;">
          <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:600;">${getAppName()}</h1>
        </div>
        <div style="padding:32px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#111827;">Your Quote Request Has Been Received</h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            Thank you for submitting your removal quote request. We have matched you with up to 5 vetted removal companies in your area.
          </p>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            You should start receiving quotes shortly. Companies will contact you directly using the details you provided.
          </p>
          <div style="background:#f3f4f6;border-radius:6px;padding:16px;margin:24px 0;">
            <p style="margin:0;font-size:13px;color:#6b7280;">Reference: <strong style="color:#111827;">${leadId}</strong></p>
          </div>
          <div style="text-align:center;margin:24px 0;">
            <a href="${trackUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 28px;border-radius:6px;">
              Track Your Quotes Online
            </a>
          </div>
          <p style="margin:0 0 8px;font-size:12px;color:#9ca3af;text-align:center;">
            Create a free account to track your quotes and see which companies are reviewing your move.
          </p>
          <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#4b5563;">
            If you have any questions, please don't hesitate to <a href="${getAppUrl()}/contact" style="color:#1e3a5f;">contact us</a>.
          </p>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to,
    subject: `Your removal quote request has been received - ${getAppName()}`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send lead confirmation:', error);
    throw new Error(`Failed to send lead confirmation email: ${error.message}`);
  }

  return data;
}

// ─── New lead notification (sent to matched company) ──────────────────────────

interface LeadSummary {
  from_postcode: string;
  to_postcode: string;
  property_size: string;
  move_date: string | null;
  packing_required: boolean;
  storage_required: boolean;
}

export async function sendNewLeadNotification(
  to: string,
  companyName: string,
  leadSummary: LeadSummary
) {
  const moveDate = leadSummary.move_date
    ? new Date(leadSummary.move_date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Flexible';

  const extras: string[] = [];
  if (leadSummary.packing_required) extras.push('Packing');
  if (leadSummary.storage_required) extras.push('Storage');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:#1e3a5f;padding:24px 32px;">
          <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:600;">${getAppName()}</h1>
        </div>
        <div style="padding:32px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#111827;">New Lead Available</h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            Hi ${companyName}, a new removal lead has been matched to your company.
          </p>
          <div style="background:#f3f4f6;border-radius:6px;padding:20px;margin:24px 0;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr>
                <td style="padding:6px 0;color:#6b7280;">From:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${leadSummary.from_postcode}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;color:#6b7280;">To:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${leadSummary.to_postcode}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;color:#6b7280;">Property:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${leadSummary.property_size.replace(/_/g, ' ')}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;color:#6b7280;">Move date:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${moveDate}</td>
              </tr>
              ${extras.length > 0 ? `
              <tr>
                <td style="padding:6px 0;color:#6b7280;">Extras:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${extras.join(', ')}</td>
              </tr>` : ''}
            </table>
          </div>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4b5563;">
            Log in to your portal to reveal the contact details and get in touch with this customer.
          </p>
          <a href="${getAppUrl()}/portal" style="display:inline-block;background:#1e3a5f;color:#ffffff;font-size:14px;font-weight:500;text-decoration:none;padding:12px 24px;border-radius:6px;">
            View Lead
          </a>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to,
    subject: `New removal lead available - ${getAppName()}`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send lead notification:', error);
    throw new Error(`Failed to send lead notification email: ${error.message}`);
  }

  return data;
}

// ─── Partner approval email (with magic link) ──────────────────────────────────

export async function sendPartnerApprovalEmail(
  to: string,
  companyName: string,
  magicLink: string,
  customMessage: string
) {
  // Convert line breaks in the custom message to HTML paragraphs
  const messageHtml = customMessage
    .split('\n\n')
    .filter((p) => p.trim())
    .map((p) => `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">${p.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:linear-gradient(135deg, #10b981, #1e3a5f);padding:32px;">
          <h1 style="margin:0 0 8px;color:#ffffff;font-size:24px;font-weight:700;">Welcome to ${getAppName()}!</h1>
          <p style="margin:0;color:rgba(255,255,255,0.85);font-size:14px;">Your application has been approved</p>
        </div>
        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            Hi <strong style="color:#111827;">${companyName}</strong>,
          </p>
          ${messageHtml}
          <div style="text-align:center;margin:32px 0;">
            <a href="${magicLink}" style="display:inline-block;background:#1e3a5f;color:#ffffff;font-size:16px;font-weight:600;text-decoration:none;padding:14px 36px;border-radius:8px;">
              Sign In to Your Portal
            </a>
          </div>
          <p style="margin:0 0 8px;font-size:12px;color:#9ca3af;text-align:center;">
            This link will expire in 24 hours. If it expires, you can request a new one from the <a href="${getAppUrl()}/login" style="color:#1e3a5f;">login page</a>.
          </p>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to,
    subject: `Welcome to ${getAppName()} — Your application has been approved!`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send partner approval email:', error);
    throw new Error(`Failed to send partner approval email: ${error.message}`);
  }

  return data;
}

// ─── Partner rejection email ────────────────────────────────────────────────────

export async function sendPartnerRejectionEmail(
  to: string,
  companyName: string,
  customMessage: string
) {
  const messageHtml = customMessage
    .split('\n\n')
    .filter((p) => p.trim())
    .map((p) => `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">${p.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:#1e3a5f;padding:24px 32px;">
          <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:600;">${getAppName()}</h1>
        </div>
        <div style="padding:32px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#111827;">Application Update</h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            Hi <strong style="color:#111827;">${companyName}</strong>,
          </p>
          ${messageHtml}
          <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#4b5563;">
            If you have any questions, please <a href="${getAppUrl()}/contact" style="color:#1e3a5f;">get in touch</a>.
          </p>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to,
    subject: `Application update - ${getAppName()}`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send partner rejection email:', error);
    throw new Error(`Failed to send partner rejection email: ${error.message}`);
  }

  return data;
}

// ─── Admin notification: new partner registration ───────────────────────────────

interface NewPartnerDetails {
  companyId: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  companyEmail: string;
  companyPhone: string;
  city: string;
  postcode: string;
  services: string[];
}

export async function sendNewPartnerNotification(details: NewPartnerDetails) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn('[email] ADMIN_EMAIL not configured, skipping new partner notification');
    return null;
  }

  const reviewUrl = `${getAppUrl()}/admin/companies/${details.companyId}`;

  const servicesList = details.services.length > 0
    ? details.services.map((s) => s.replace(/_/g, ' ')).join(', ')
    : 'None specified';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:linear-gradient(135deg, #7c3aed, #1e3a5f);padding:24px 32px;">
          <h1 style="margin:0 0 4px;color:#ffffff;font-size:20px;font-weight:600;">${getAppName()} Admin</h1>
          <p style="margin:0;color:rgba(255,255,255,0.8);font-size:13px;">New partner application</p>
        </div>
        <div style="padding:32px;">
          <h2 style="margin:0 0 8px;font-size:18px;color:#111827;">${details.companyName}</h2>
          <p style="margin:0 0 20px;font-size:14px;color:#6b7280;">
            A new removal company has registered and is awaiting your review.
          </p>

          <div style="background:#f3f4f6;border-radius:8px;padding:20px;margin:0 0 24px;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Contact:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${details.contactName}</td>
              </tr>
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Email:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${details.contactEmail}</td>
              </tr>
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Company email:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${details.companyEmail}</td>
              </tr>
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Phone:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${details.companyPhone}</td>
              </tr>
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Location:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${details.city}, ${details.postcode}</td>
              </tr>
              <tr>
                <td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top;">Services:</td>
                <td style="padding:6px 0;color:#111827;font-weight:500;">${servicesList}</td>
              </tr>
            </table>
          </div>

          <a href="${reviewUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 28px;border-radius:6px;">
            Review Application
          </a>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to: adminEmail,
    subject: `New partner application: ${details.companyName} — ${getAppName()}`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send new partner notification:', error);
    // Don't throw — admin notification failure shouldn't block registration
    return null;
  }

  return data;
}

// ─── Low credit warning (sent to company) ─────────────────────────────────────

export async function sendLowCreditWarning(
  to: string,
  companyName: string,
  balance: number
) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#f9fafb;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <div style="background:#1e3a5f;padding:24px 32px;">
          <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:600;">${getAppName()}</h1>
        </div>
        <div style="padding:32px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#111827;">Low Credit Balance</h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
            Hi ${companyName}, your credit balance is running low.
          </p>
          <div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:6px;padding:16px;margin:24px 0;">
            <p style="margin:0;font-size:14px;color:#92400e;">
              Current balance: <strong>${balance} credits</strong>
            </p>
          </div>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4b5563;">
            Without enough credits, you won't be able to reveal new lead contact details. Top up now to avoid missing out on potential customers.
          </p>
          <a href="${getAppUrl()}/portal/billing" style="display:inline-block;background:#1e3a5f;color:#ffffff;font-size:14px;font-weight:500;text-decoration:none;padding:12px 24px;border-radius:6px;">
            Buy Credits
          </a>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
          <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
            &copy; ${new Date().getFullYear()} ${getAppName()}. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await getResend().emails.send({
    from: `${getAppName()} <${getFromEmail()}>`,
    to,
    subject: `Low credit balance - ${getAppName()}`,
    html,
  });

  if (error) {
    console.error('[email] Failed to send low credit warning:', error);
    throw new Error(`Failed to send low credit warning email: ${error.message}`);
  }

  return data;
}
