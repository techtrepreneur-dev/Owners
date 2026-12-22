import { BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME, CLIENT_URL, TOKEN_LIFETIME_MINUTES } from "../constants.js";
import { createError } from "../utils.js";

// Emails go out through Brevo's API (just fetch, no SMTP or extra package).

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
    if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) {
        throw createError(500, "BREVO_API_KEY and BREVO_SENDER_EMAIL are required to send email");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": BREVO_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
            sender: { email: BREVO_SENDER_EMAIL, name: BREVO_SENDER_NAME },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    if (!response.ok) {
        console.log("Brevo send failed:", response.status, await response.text());
        throw createError(502, "Email not sent, try again");
    }
}

// ---------------------------------------------------------------------------------------
// The two emails (same look as the old React email templates in the client)
// ---------------------------------------------------------------------------------------

// stops a name like "<b>Ada</b>" from becoming HTML inside the email
const escapeHtml = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const layout = (body: string) => `
<div style="padding:40px 0;background:#ffffff">
  <div style="max-width:560px;margin:0 auto;border-radius:10px;overflow:hidden">
    <div style="background:#111113;padding:12px 40px;text-align:center;color:#ffffff;letter-spacing:2px;font-weight:600;font-family:sans-serif">
      <span style="font-size:32px">O</span><span style="font-size:24px">w</span><span style="font-size:20px">n</span><span style="color:#F8D34F">ers</span>
    </div>
    <div style="background:#fcfcfc;padding:20px;font-family:sans-serif">${body}</div>
  </div>
</div>`;

const expiresText = TOKEN_LIFETIME_MINUTES === 60 ? "1 hour" : `${TOKEN_LIFETIME_MINUTES} minutes`;

export function sendVerificationEmail(firstName: string, email: string, token: string) {
    // the client's /verify-email page reads token and email from the link
    const link = `${CLIENT_URL}/verify-email?${new URLSearchParams({ token, email }).toString()}`;

    return sendEmail({
        to: email,
        subject: "Your verification link",
        html: layout(`
      <p style="font-size:16px;font-weight:bold;letter-spacing:1px">Hey ${escapeHtml(firstName)}!</p>
      <p style="font-size:14px;margin:0">Welcome to Owners, thank you for registering with us. Click on the button below to verify your email to login.</p>
      <a href="${escapeHtml(link)}" style="display:inline-block;margin-top:10px;background:#27272a;color:#ffffff;padding:10px;border-radius:3px;font-size:14px;text-decoration:none">Verify Email</a>
      <p style="font-size:12px;color:#8898aa;margin-top:20px">This link expires in ${expiresText}.</p>`),
    });
}

export function sendApplicationApprovedEmail(name: string, email: string, propertyName: string) {
    // the client's /verify-email page reads token and email from the link
    const link = `${CLIENT_URL}/tenants/applications`;

    return sendEmail({
        to: email,
        subject: "Application Accepted",
        html: layout(`
      <p style="font-size:16px;font-weight:bold;letter-spacing:1px">Hey ${escapeHtml(name)}!</p>
      <p style="font-size:14px;margin:0">Your application for <i> ${escapeHtml(propertyName)} </i> has been accepted. Quickly head over to your Owners dashboard and contact agent.</p>
      <a href="${escapeHtml(link)}" style="display:inline-block;margin-top:10px;background:#27272a;color:#ffffff;padding:10px;border-radius:3px;font-size:14px;text-decoration:none">Dashboard</a>
      `),
    });
}


export function sendForgetPasswordOtpEmail(firstName: string, email: string, token: string) {
    return sendEmail({
        to: email,
        subject: "One Time Password",
        html: layout(`
      <p style="font-size:16px;font-weight:bold;letter-spacing:1px">Hey ${escapeHtml(firstName)}!</p>
      <p style="font-size:14px;margin:0">Here is your OTP. Use this to change your password on the platform.<br />Do not share this code with anybody</p>
      <p style="font-size:20px;margin-top:10px;padding:5px 10px;border-radius:3px;background:#f1f1f2;letter-spacing:5px;display:inline-block">${token}</p>
      <p style="font-size:12px;color:#8898aa;margin-top:20px">This code expires in ${expiresText}.</p>`),
    });
}
