const { z } = require('zod');

const registerSchema = z
  .object({
    firstName: z.string().min(3, { message: 'First name is too short' }),
    lastName: z.string().min(3, { message: 'Last name is too short' }),
    email: z.string().email({ message: 'Invalid email address' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/\d/, { message: 'Password must contain at least one number' }),
    confirmPassword: z.string().min(8, { message: 'Confirm password is too short' }),
    profileImage: z.string().url({ message: 'Invalid profile image URL' }).optional(),
    phoneNumber: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().optional(),
  googleId: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  profileImage: z.string().optional(),
}).refine((data) => data.password || data.googleId, {
  message: 'Either password or googleId is required',
  path: ['password'],
});

const refreshSchema = z.object({
  token: z.string().min(1, { message: 'Refresh token is required' }),
});

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
});

const resetPasswordSchema = z
  .object({
    token: z.string().min(1, { message: 'Token is required' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/\d/, { message: 'Password must contain at least one number' }),
    confirmPassword: z.string().min(1, { message: 'Confirm password is required' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

const updateLanguageSchema = z.object({
  languagePref: z.enum(['EN', 'AR', 'FR'], { message: 'Invalid language preference' }),
});

const verifyEmailSchema = z.object({
  token: z.string().optional(),
  email: z.string().email({ message: 'Invalid email address' }).optional(),
  resend: z.boolean().optional(),
}).refine((data) => data.token || data.email, {
  message: 'Either token or email is required',
  path: ['token'],
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateLanguageSchema,
  verifyEmailSchema,
};
