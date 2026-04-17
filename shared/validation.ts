import { z } from 'zod';

// Validation schemas
export const nameSchema = z.string()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');

export const emailSchema = z.string()
  .email('Invalid email format');

export const addressSchema = z.string()
  .max(400, 'Address must be at most 400 characters');

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must be at most 16 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character');

export const ratingSchema = z.number()
  .min(1, 'Rating must be at least 1')
  .max(5, 'Rating must be at most 5');

// Registration schema
export const registrationSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

// Add user schema (admin)
export const addUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: z.enum(['admin', 'user', 'store_owner']),
});

export type AddUserInput = z.infer<typeof addUserSchema>;

// Add store schema (admin)
export const addStoreSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
});

export type AddStoreInput = z.infer<typeof addStoreSchema>;

// Submit rating schema
export const submitRatingSchema = z.object({
  storeId: z.number().int().positive(),
  ratingValue: ratingSchema,
});

export type SubmitRatingInput = z.infer<typeof submitRatingSchema>;

// Update password schema
export const updatePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: passwordSchema,
});

export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
