const { resendApiKey, emailFrom } = require('../config/env');

// Sends an email through Resend (https://resend.com). Without RESEND_API_KEY (local
// development) the email is printed to the console instead, so links can still be followed.
const sendEmail = async ({ to, subject, text, html, replyTo }) => {
  if (!resendApiKey) {
    console.log(
      `\n----- email (not sent: RESEND_API_KEY is not set) -----\nTo: ${to}\nSubject: ${subject}\n\n${text}\n-------------------------------------------------------\n`
    );
    return { delivered: false };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: emailFrom,
      to: [to],
      subject,
      text,
      html,
      ...(replyTo && { reply_to: replyTo }),
    }),
  });
  if (!response.ok) {
    throw new Error(`Email send failed (${response.status}): ${await response.text()}`);
  }
  return { delivered: true };
};

module.exports = { sendEmail };
