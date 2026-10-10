const { z } = require('zod');

const timeString = z.string().regex(/^\d{2}:\d{2}$/, 'Times must be in HH:MM format');
const password = z.string().min(8, 'Password must be at least 8 characters').max(128);

exports.registerSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  username: z.string().trim().min(3, 'Username must be at least 3 characters').max(30),
  email: z.string().trim().email('A valid email is required'),
  password,
});

exports.loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

const { FLIGHT_ROLES } = require('../models/FlightLog');

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// Block time in minutes; an arrival earlier than departure crossed midnight.
const flightMinutes = ({ departureTime, arrivalTime }) => {
  const minutes = toMinutes(arrivalTime) - toMinutes(departureTime);
  return minutes < 0 ? minutes + 24 * 60 : minutes;
};

const minutesField = z
  .number()
  .int()
  .min(0)
  .max(24 * 60)
  .default(0);
const landingsField = z.number().int().min(0, 'Landings cannot be negative').max(99).default(0);

exports.flightLogSchema = z
  .object({
    date: z.coerce.date({ invalid_type_error: 'A valid date is required' }),
    aircraftType: z.string().trim().min(1, 'Aircraft type is required').max(100),
    aircraftRegistration: z.string().trim().toUpperCase().max(15).optional().default(''),
    departureTime: timeString,
    arrivalTime: timeString,
    whereFrom: z.string().trim().min(1, 'Departure location is required').max(100),
    destination: z.string().trim().min(1, 'Destination is required').max(100),
    landingType: z.string().trim().min(1, 'Landing type is required').max(100),
    role: z.enum(FLIGHT_ROLES, {
      errorMap: () => ({ message: 'Choose your role on this flight' }),
    }),
    picName: z.string().trim().max(100).optional().default(''),
    nightMinutes: minutesField,
    instrumentMinutes: minutesField,
    crossCountry: z.boolean().default(false),
    dayLandings: landingsField,
    nightLandings: landingsField,
    notes: z.string().max(2000).optional().default(''),
  })
  .superRefine((flight, ctx) => {
    const total = flightMinutes(flight);
    if (flight.nightMinutes > total) {
      ctx.addIssue({ code: 'custom', message: 'Night time cannot exceed the flight time' });
    }
    if (flight.instrumentMinutes > total) {
      ctx.addIssue({ code: 'custom', message: 'Instrument time cannot exceed the flight time' });
    }
  });

const { DOCUMENT_KINDS } = require('../models/User');

exports.documentSchema = z.object({
  kind: z.enum(DOCUMENT_KINDS, { errorMap: () => ({ message: 'Choose a document type' }) }),
  name: z.string().trim().min(1, 'Document name is required').max(80),
  reference: z.string().trim().max(50).optional().default(''),
  // "yyyy-MM-dd" from a date input, or null/empty for documents that don't expire
  expiresOn: z
    .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiry must be a valid date'), z.null()])
    .optional()
    .transform((value) => (value ? new Date(value) : null)),
});

exports.emailOnlySchema = z.object({
  email: z.string().trim().toLowerCase().email('A valid email is required'),
});

const linkToken = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{64}$/, 'This link is invalid or has expired');

exports.tokenSchema = z.object({ token: linkToken });

exports.resetPasswordSchema = z.object({ token: linkToken, password });

exports.contactSchema = z.object({
  name: z.string().trim().min(1, 'Your name is required').max(100),
  email: z.string().trim().email('A valid email is required'),
  message: z
    .string()
    .trim()
    .min(10, 'Message should be at least 10 characters')
    .max(5000, 'Message is too long'),
  // Honeypot: hidden from people, filled in by bots
  website: z.string().max(200).optional().default(''),
});

exports.passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  password,
});

// Base64 data URL from the browser; ~1.5M chars is roughly a 1MB image.
exports.profilePictureSchema = z.object({
  profilePicture: z
    .string()
    .max(1_500_000, 'Image must be smaller than 1MB')
    .regex(/^data:image\/(png|jpe?g|gif|webp);base64,/, 'Profile picture must be an image'),
});
