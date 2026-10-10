// Plain-text + HTML versions of every email SkyLog sends.

const escapeHtml = (value = '') =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

const layout = (title, bodyHtml) => `<!doctype html>
<html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden">
        <tr><td style="background:#0b1220;padding:20px 28px;font-size:22px;font-weight:bold;color:#ffffff">Sky<span style="color:#38bdf8">Log</span></td></tr>
        <tr><td style="padding:28px">
          <h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(title)}</h1>
          ${bodyHtml}
        </td></tr>
      </table>
      <p style="font-size:12px;color:#64748b;margin-top:16px">SkyLog · Digital pilot logbook</p>
    </td></tr>
  </table>
</body></html>`;

const button = (href, label) =>
  `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="background:#0ea5e9;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">${escapeHtml(label)}</a></p>
   <p style="font-size:13px;color:#64748b">Or paste this link into your browser:<br><span style="word-break:break-all">${escapeHtml(href)}</span></p>`;

exports.verifyEmail = ({ firstName, link }) => ({
  subject: 'Confirm your email for SkyLog',
  text: `Hi ${firstName},\n\nConfirm your email address for SkyLog by opening this link (valid for 24 hours):\n${link}\n\nIf you didn't create a SkyLog account, you can ignore this email.`,
  html: layout(
    'Confirm your email',
    `<p>Hi ${escapeHtml(firstName)},</p>
     <p>Confirm your email address so we can reach you about your account. The link is valid for 24 hours.</p>
     ${button(link, 'Confirm email')}
     <p style="font-size:13px;color:#64748b">If you didn't create a SkyLog account, you can ignore this email.</p>`
  ),
});

exports.resetPassword = ({ firstName, link }) => ({
  subject: 'Reset your SkyLog password',
  text: `Hi ${firstName},\n\nSomeone (hopefully you) asked to reset your SkyLog password. Open this link to choose a new one (valid for 30 minutes):\n${link}\n\nIf you didn't ask for this, ignore this email; your password stays the same.`,
  html: layout(
    'Reset your password',
    `<p>Hi ${escapeHtml(firstName)},</p>
     <p>Someone (hopefully you) asked to reset your SkyLog password. The link is valid for 30 minutes and works once.</p>
     ${button(link, 'Choose a new password')}
     <p style="font-size:13px;color:#64748b">If you didn't ask for this, ignore this email. Your password stays the same.</p>`
  ),
});

exports.contactMessage = ({ name, email, message }) => ({
  subject: `SkyLog contact form: ${name}`,
  text: `From: ${name} <${email}>\n\n${message}`,
  html: layout(
    'New contact form message',
    `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
     <p style="white-space:pre-wrap;background:#f8fafc;border-radius:8px;padding:16px">${escapeHtml(message)}</p>`
  ),
});
