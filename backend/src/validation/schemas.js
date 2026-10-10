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

exports.flightLogSchema = z.object({
  date: z.coerce.date({ invalid_type_error: 'A valid date is required' }),
  aircraftType: z.string().trim().min(1, 'Aircraft type is required').max(100),
  departureTime: timeString,
  arrivalTime: timeString,
  whereFrom: z.string().trim().min(1, 'Departure location is required').max(100),
  destination: z.string().trim().min(1, 'Destination is required').max(100),
  landingType: z.string().trim().min(1, 'Landing type is required').max(100),
  notes: z.string().max(2000).optional().default(''),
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
