require('dotenv').config();

const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

// Comma-separated list, e.g. "http://localhost:5173,https://skylog.vercel.app"
const clientUrls = process.env.CLIENT_URL.split(',').map((url) => url.trim());

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls,
  // Base URL for links in emails (verify, reset); defaults to the first CLIENT_URL
  appUrl: (process.env.APP_URL || clientUrls[0]).replace(/\/$/, ''),
  weatherApiKey: process.env.WEATHER_API_KEY,
  // Email via Resend; without a key, emails are printed to the console instead
  resendApiKey: process.env.RESEND_API_KEY,
  emailFrom: process.env.EMAIL_FROM || 'SkyLog <onboarding@resend.dev>',
  supportEmail: process.env.SUPPORT_EMAIL,
};
