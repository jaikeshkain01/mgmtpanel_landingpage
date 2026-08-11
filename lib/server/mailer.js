import "server-only";
import nodemailer from "nodemailer";

/**
 * Provider-agnostic mailer for the landing page's own API. Two transports:
 *
 *   1. Resend HTTP API  (preferred)  — sends over HTTPS (port 443).
 *   2. SMTP via nodemailer (fallback) — Gmail, company SMTP, SES, etc.
 *
 * WHY the HTTP API path exists: many hosts (Linode, DigitalOcean, …) block
 * outbound SMTP ports (25/465/587) by default, which surfaces as a
 * "Connection timeout" on every send. The Resend API uses port 443, which is
 * never blocked, so it works where SMTP silently times out.
 *
 * Selection: if RESEND_API_KEY is set, the Resend API is used. Otherwise the
 * mailer falls back to SMTP (MAIL_HOST/MAIL_USER/MAIL_PASS). If neither is set
 * it no-ops (never throws), so a missing config can't take the signup flow down.
 *
 *   Resend: RESEND_API_KEY, MAIL_FROM (domain must be verified in Resend)
 *   SMTP:   MAIL_HOST, MAIL_PORT, MAIL_SECURE, MAIL_USER, MAIL_PASS, MAIL_FROM
 */
const globalForMail = globalThis;

/**
 * When `isTesting` is true, sendMail() short-circuits and never actually sends
 * an email (useful while SMTP/Resend keys are unavailable). Set it to false to
 * enable real email sending through the configured transport (Resend or SMTP).
 * Driven by NEXT_PUBLIC_IS_TESTING in .env so the frontend can read it too.
 */
const isTesting = process.env.NEXT_PUBLIC_IS_TESTING === "true";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

const isResendConfigured = () => Boolean(process.env.RESEND_API_KEY);

const isSmtpConfigured = () =>
  Boolean(process.env.MAIL_HOST && process.env.MAIL_USER && process.env.MAIL_PASS);

function getTransporter() {
  if (globalForMail.__stackpttTransporter) return globalForMail.__stackpttTransporter;
  if (!isSmtpConfigured()) return null;

  const port = Number(process.env.MAIL_PORT) || 587;
  const secure =
    process.env.MAIL_SECURE !== undefined
      ? process.env.MAIL_SECURE === "true"
      : port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port,
    secure,
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
  });
  globalForMail.__stackpttTransporter = transporter;
  return transporter;
}

/**
 * Send via the Resend HTTP API (port 443).
 * @returns {Promise<{sent: boolean, messageId?: string, error?: string}>}
 */
async function sendViaResend({ to, subject, html, text, from }) {
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html, text }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = data.message || data.name || `HTTP ${res.status}`;
      console.error(`[mailer] Resend failed to send "${subject}" to ${to}:`, error);
      return { sent: false, error };
    }

    console.log(`[mailer] Sent "${subject}" to ${to} via Resend (${data.id})`);
    return { sent: true, messageId: data.id };
  } catch (err) {
    console.error(`[mailer] Resend request error for "${subject}" to ${to}:`, err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Send an email. Never throws for a delivery/config problem — returns a result
 * object so callers can decide whether to care.
 * @returns {Promise<{sent: boolean, skipped?: boolean, messageId?: string, error?: string}>}
 */
export async function sendMail({ to, subject, html, text, from }) {
  if (isTesting) {
    console.warn(`[mailer] Testing mode — bypassed email "${subject}" to ${to}.`);
    return { sent: false, skipped: true, error: "Testing mode — email bypassed" };
  }

  const fromAddress = from || process.env.MAIL_FROM || process.env.MAIL_USER;

  if (isResendConfigured()) {
    return sendViaResend({ to, subject, html, text, from: fromAddress });
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[mailer] Skipped email to ${to} — mailer not configured.`);
    return { sent: false, skipped: true, error: "Mailer not configured" };
  }

  try {
    const info = await transporter.sendMail({ from: fromAddress, to, subject, text, html });
    console.log(`[mailer] Sent "${subject}" to ${to} (${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[mailer] Failed to send "${subject}" to ${to}:`, err.message);
    return { sent: false, error: err.message };
  }
}
