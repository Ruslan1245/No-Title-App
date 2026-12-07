import "server-only";

// Thin wrapper around Resend's HTTP API for one-off transactional emails that
// Supabase Auth has no built-in template for (e.g. "your application was
// approved"). Requires RESEND_API_KEY — and, like the auth confirmation
// email, the `from` address needs a verified sending domain in Resend to
// reach any recipient other than the Resend account's own email.
export async function sendEmail({
  to, subject, html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: true } | { error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { error: "RESEND_API_KEY is not configured." };

  const from = process.env.EMAIL_FROM || "NTMC Investigator Portal <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) return { error: `Resend error ${res.status}: ${await res.text()}` };
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Unknown email error." };
  }
}

const SITE_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export function approvedEmailHtml(firstName: string): string {
  const name = firstName.trim() || "Investigator";
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0C0A07; padding:40px 16px; font-family:Helvetica,Arial,sans-serif;">
  <tr>
    <td align="center">
      <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px; width:100%; background:#151209; border:1px solid #2A2415; border-radius:4px;">
        <tr>
          <td style="padding:32px 36px 0;">
            <div style="font-family:Arial Black,Helvetica,sans-serif; font-weight:900; text-transform:uppercase; letter-spacing:.06em; font-size:13px; color:#CBB084;">
              NTMC &middot; Investigator Portal
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 36px 0;">
            <h1 style="margin:0; font-family:Arial Black,Helvetica,sans-serif; font-weight:900; text-transform:uppercase; letter-spacing:.01em; font-size:24px; color:#ECE6D7;">
              Access approved
            </h1>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 36px 0;">
            <p style="margin:0; font-size:14.5px; line-height:1.6; color:#B7B0A0;">
              Hi ${name}, an administrator has approved your investigator account. You can sign in now.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:26px 36px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center" style="border-radius:3px; background:#CBB084;">
                  <a href="${SITE_URL}/login"
                     style="display:inline-block; padding:13px 28px; font-family:Arial Black,Helvetica,sans-serif; font-weight:900; text-transform:uppercase; letter-spacing:.05em; font-size:13px; color:#0C0A07; text-decoration:none; border-radius:3px;">
                    Sign in
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 36px 32px;">
            <hr style="border:none; border-top:1px solid #2A2415; margin:0 0 18px;">
            <p style="margin:0; font-size:11.5px; line-height:1.6; color:#6B6557;">
              Didn&rsquo;t request this account? Contact your administrator.
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}
