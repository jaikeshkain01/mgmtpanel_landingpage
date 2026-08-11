import "server-only";

/**
 * Email content builders (ported from the panel backend utils/emailTemplates.js).
 * Returns { subject, text, html }. HTML uses inline styles + the StackPTT
 * palette: primary #3b78c6 · navy #204161 · accent #ffc107.
 */
const BRAND = {
  primary: "#3b78c6",
  navy: "#204161",
  accent: "#ffc107",
  text: "#1f2937",
  muted: "#6b7280",
  surface: "#f4f6f9",
  border: "#e5e7eb",
};

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Welcome email for a newly-created account. Does NOT contain the password
 * (the user set it during signup). Carries the login username + panel URL.
 */
export function accountWelcomeEmail({
  companyName,
  username,
  panelUrl,
  plan = "demo",
  appUserValidDays,
  subscriptionMonths,
}) {
  const isDemo = plan === "demo";
  const planLabel = isDemo ? "Demo" : "Premium";
  const greetingName = companyName ? escapeHtml(companyName) : "there";

  const trialLine = isDemo
    ? `This is a free demo account${
        appUserValidDays ? ` — app users stay active for ${appUserValidDays} days` : ""
      }.`
    : `Your Premium account is ready${
        subscriptionMonths
          ? ` — app users are activated for ${subscriptionMonths} month${
              Number(subscriptionMonths) > 1 ? "s" : ""
            } and renew monthly`
          : ""
      }.`;

  const subject = `Your StackPTT ${planLabel} account is ready`;

  const text = [
    `Hi ${companyName || "there"},`,
    ``,
    `Your StackPTT ${planLabel} account has been created.`,
    trialLine,
    ``,
    `Log in to the management panel:`,
    panelUrl,
    ``,
    `Username: ${username}`,
    `Password: the password you chose during signup.`,
    ``,
    `If you didn't request this account, you can ignore this email.`,
    ``,
    `— The StackPTT team`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${BRAND.surface};font-family:'Nunito',Segoe UI,Arial,sans-serif;color:${BRAND.text};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${BRAND.surface};padding:24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background-color:${BRAND.navy};padding:28px 32px;">
              <span style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.5px;">Stack<span style="color:${BRAND.accent};">PTT</span></span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:${BRAND.navy};">Welcome aboard, ${greetingName}!</h1>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${BRAND.muted};">
                Your StackPTT <strong style="color:${BRAND.text};">${planLabel}</strong> account has been created. ${escapeHtml(trialLine)}
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${BRAND.surface};border:1px solid ${BRAND.border};border-radius:12px;margin:0 0 24px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:${BRAND.muted};">Username</p>
                    <p style="margin:0 0 14px;font-size:16px;font-weight:700;color:${BRAND.navy};font-family:'Courier New',monospace;">${escapeHtml(username)}</p>
                    <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:${BRAND.muted};">Password</p>
                    <p style="margin:0;font-size:14px;color:${BRAND.text};">The password you chose during signup.</p>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                <tr>
                  <td style="border-radius:10px;background-color:${BRAND.primary};">
                    <a href="${escapeHtml(panelUrl)}" target="_blank" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;border-radius:10px;">Log in to the panel &rarr;</a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 4px;font-size:13px;color:${BRAND.muted};">Or paste this link into your browser:</p>
              <p style="margin:0 0 24px;font-size:13px;"><a href="${escapeHtml(panelUrl)}" target="_blank" style="color:${BRAND.primary};word-break:break-all;">${escapeHtml(panelUrl)}</a></p>

              <hr style="border:none;border-top:1px solid ${BRAND.border};margin:0 0 16px;" />
              <p style="margin:0;font-size:12px;line-height:1.6;color:${BRAND.muted};">
                If you didn't request this account, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:${BRAND.surface};border-top:1px solid ${BRAND.border};">
              <p style="margin:0;font-size:12px;color:${BRAND.muted};">&copy; StackPTT · StackIOT. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}
