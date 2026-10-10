const { sendEmail } = require('../services/mailer');
const templates = require('../services/emailTemplates');
const HttpError = require('../utils/HttpError');
const { supportEmail } = require('../config/env');

exports.sendContactMessage = async (req, res) => {
  const { name, email, message, website } = req.body;
  const ok = { message: "Thanks! Your message has been sent. We'll get back to you soon." };

  // Bots fill the hidden "website" field; pretend it worked and drop the message.
  if (website) return res.json(ok);

  try {
    await sendEmail({
      to: supportEmail || 'support@skylog.local',
      replyTo: email,
      ...templates.contactMessage({ name, email, message }),
    });
  } catch (err) {
    console.error('Could not send contact message:', err.message);
    throw new HttpError(502, 'Your message could not be sent right now. Please try again later.');
  }
  res.json(ok);
};
