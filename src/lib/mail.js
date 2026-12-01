import { Mailflash, sendBatch } from "mailflash";
import { escapeHtml } from "@/lib/security";

function getFromAddress() {
  return (
    process.env.MAILFLASH_FROM ||
    process.env.EMAIL_FROM ||
    "Pagebuild <noreply@pagebuild.me>"
  );
}

function getMailClient() {
  const apiKey = process.env.MAILFLASH_API_KEY;
  if (!apiKey) return null;
  return new Mailflash(apiKey);
}

function renderEmailLayout({ preheader = "", title, badge = "", bodyHtml, footerNote }) {
  const safePreheader = escapeHtml(preheader);
  const safeTitle = escapeHtml(title);
  const safeBadge = badge ? escapeHtml(badge) : "";
  const safeFooter = escapeHtml(
    footerNote ||
      "You received this email because you have an account on Pagebuild."
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #09090B; color: #F4F4F5; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${safePreheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #09090B; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px;">
          <!-- Brand Header -->
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width: 28px; height: 28px; border-radius: 7px; background-color: #FFFFFF; text-align: center; vertical-align: middle; color: #09090B; font-weight: 800; font-size: 14px; font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;">
                    S
                  </td>
                  <td style="padding-left: 10px; font-size: 16px; font-weight: 700; letter-spacing: -0.02em; color: #FFFFFF;">
                    Pagebuild
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Card -->
          <tr>
            <td style="background-color: #121216; border: 1px solid #27272A; border-radius: 14px; padding: 32px 28px;">
              <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; color: #FAFAFA;">
                ${safeTitle}
              </h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top: 20px; font-size: 12px; line-height: 1.5; color: #71717A;">
              ${safeFooter}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
  text,
  replyTo,
}) {
  const client = getMailClient();
  if (!client) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[DEV Mailflash skipped - set MAILFLASH_API_KEY] To: ${to} | Subject: ${subject}`
      );
    }
    return { skipped: true };
  }

  return client.send({
    from: getFromAddress(),
    to,
    subject,
    html,
    ...(text ? { text } : {}),
    ...(replyTo ? { replyTo } : {}),
  });
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const safeName = escapeHtml(name || "there");
  const safeUrl = escapeHtml(resetUrl);

  const html = renderEmailLayout({
    preheader: "Reset your Pagebuild password (link valid for 1 hour).",
    badge: "Security",
    title: "Reset your password",
    bodyHtml: `
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #A1A1AA;">
        Hi <strong style="color: #E4E4E7;">${safeName}</strong>,
      </p>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #A1A1AA;">
        We received a request to reset your Pagebuild password. Click the button below to choose a new password. This link expires in 1 hour.
      </p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
        <tr>
          <td style="border-radius: 8px; background-color: #5B5CE6;">
            <a href="${safeUrl}" style="display: inline-block; padding: 11px 20px; font-size: 13px; font-weight: 600; color: #FFFFFF; text-decoration: none;">
              Reset Password
            </a>
          </td>
        </tr>
      </table>
      <div style="padding: 12px 14px; background-color: #09090B; border: 1px solid #27272A; border-radius: 8px;">
        <div style="font-size: 11px; color: #71717A; margin-bottom: 4px;">Or copy this link into your browser:</div>
        <div style="font-size: 11px; color: #818CF8; word-break: break-all; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">${safeUrl}</div>
      </div>
    `,
    footerNote:
      "If you did not request a password reset, you can safely ignore this email.",
  });

  return sendTransactionalEmail({
    to,
    subject: "Reset your Pagebuild password",
    text: `Hi ${name || "there"},\n\nReset your Pagebuild password using the link below (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html,
  });
}

export async function sendVerificationEmail({ to, name, verifyUrl }) {
  const safeName = escapeHtml(name || "there");
  const safeUrl = escapeHtml(verifyUrl);

  const html = renderEmailLayout({
    preheader: "Confirm your email address for your Pagebuild account.",
    badge: "Account Verification",
    title: "Verify your email address",
    bodyHtml: `
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #A1A1AA;">
        Hi <strong style="color: #E4E4E7;">${safeName}</strong>,
      </p>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #A1A1AA;">
        Welcome to Pagebuild. Confirm your email address below to secure your developer portfolio account.
      </p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
        <tr>
          <td style="border-radius: 8px; background-color: #FFFFFF;">
            <a href="${safeUrl}" style="display: inline-block; padding: 11px 20px; font-size: 13px; font-weight: 600; color: #09090B; text-decoration: none;">
              Verify Email
            </a>
          </td>
        </tr>
      </table>
      <div style="padding: 12px 14px; background-color: #09090B; border: 1px solid #27272A; border-radius: 8px;">
        <div style="font-size: 11px; color: #71717A; margin-bottom: 4px;">Verification URL:</div>
        <div style="font-size: 11px; color: #818CF8; word-break: break-all; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">${safeUrl}</div>
      </div>
    `,
    footerNote: "This verification link expires in 24 hours.",
  });

  return sendTransactionalEmail({
    to,
    subject: "Verify your Pagebuild email address",
    text: `Hi ${name || "there"},\n\nVerify your Pagebuild email address:\n${verifyUrl}`,
    html,
  });
}

export async function sendWeeklyDigestEmails(digests) {
  if (
    !process.env.MAILFLASH_API_KEY ||
    !Array.isArray(digests) ||
    digests.length === 0
  ) {
    return { queued: 0, skipped: true };
  }

  const from = getFromAddress();
  const messages = digests.map((item) => {
    const safeName = escapeHtml(item.name || item.username || "Creator");
    const safeHandle = escapeHtml(item.username || "");
    const safeTopSource = escapeHtml(item.topSource || "direct");
    const safeDashboardUrl = escapeHtml(item.dashboardUrl);
    const views = Number(item.views) || 0;
    const clicks = Number(item.clicks) || 0;

    const html = renderEmailLayout({
      preheader: `${views} views and ${clicks} clicks on @${safeHandle} this week.`,
      badge: "Weekly Digest",
      title: `Analytics summary for @${safeHandle}`,
      bodyHtml: `
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #A1A1AA;">
          Hi <strong style="color: #E4E4E7;">${safeName}</strong>, here is how your portfolio performed over the last 7 days:
        </p>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
          <tr>
            <td width="32%" style="background-color: #09090B; border: 1px solid #27272A; border-radius: 10px; padding: 14px; vertical-align: top;">
              <div style="font-size: 11px; color: #71717A; margin-bottom: 6px;">Total views</div>
              <div style="font-size: 22px; font-weight: 700; color: #FFFFFF;">${views.toLocaleString()}</div>
            </td>
            <td width="2%"></td>
            <td width="32%" style="background-color: #09090B; border: 1px solid #27272A; border-radius: 10px; padding: 14px; vertical-align: top;">
              <div style="font-size: 11px; color: #71717A; margin-bottom: 6px;">Total clicks</div>
              <div style="font-size: 22px; font-weight: 700; color: #FFFFFF;">${clicks.toLocaleString()}</div>
            </td>
            <td width="2%"></td>
            <td width="32%" style="background-color: #09090B; border: 1px solid #27272A; border-radius: 10px; padding: 14px; vertical-align: top;">
              <div style="font-size: 11px; color: #71717A; margin-bottom: 6px;">Top source</div>
              <div style="font-size: 14px; font-weight: 600; color: #818CF8; word-break: break-word;">${safeTopSource}</div>
            </td>
          </tr>
        </table>

        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td style="border-radius: 8px; background-color: #5B5CE6;">
              <a href="${safeDashboardUrl}" style="display: inline-block; padding: 11px 20px; font-size: 13px; font-weight: 600; color: #FFFFFF; text-decoration: none;">
                Open Analytics Dashboard
              </a>
            </td>
          </tr>
        </table>
      `,
      footerNote:
        "Manage weekly digest preferences anytime in Settings on Pagebuild.",
    });

    return {
      from,
      to: item.to,
      subject: `Your weekly Pagebuild summary (@${item.username})`,
      html,
    };
  });

  return sendBatch(messages);
}
