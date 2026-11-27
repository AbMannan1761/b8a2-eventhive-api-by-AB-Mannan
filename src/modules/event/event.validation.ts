import { z } from 'zod';

const isoDateSchema = z
  .string({ message: 'Date is required' })
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Date must be a valid ISO date string',
  });

export const createEventSchema = z.object({
  title: z
    .string({ message: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title must be at most 255 characters'),
  description: z
    .string({ message: 'Description is required' })
    .trim()
    .min(1, 'Description cannot be empty'),
  category: z
    .string({ message: 'Category is required' })
    .trim()
    .min(1, 'Category cannot be empty')
    .max(100, 'Category must be at most 100 characters'),
  date: isoDateSchema,
  location: z
    .string({ message: 'Location is required' })
    .trim()
    .min(1, 'Location cannot be empty')
    .max(255, 'Location must be at most 255 characters'),
  total_seats: z
    .number({ message: 'Total seats must be a number' })
    .int('Total seats must be an integer')
    .min(1, 'Total seats must be greater than 0'),
  price: z
    .number({ message: 'Price must be a number' })
    .min(0, 'Price must be 0 or greater'),
});

export const updateEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title cannot be empty')
      .max(255, 'Title must be at most 255 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .min(1, 'Description cannot be empty')
      .optional(),
    category: z
      .string()
      .trim()
      .min(1, 'Category cannot be empty')
      .max(100, 'Category must be at most 100 characters')
      .optional(),
    date: isoDateSchema.optional(),
    location: z
      .string()
      .trim()
      .min(1, 'Location cannot be empty')
      .max(255, 'Location must be at most 255 characters')
      .optional(),
    total_seats: z
      .number({ message: 'Total seats must be a number' })
      .int('Total seats must be an integer')
      .min(1, 'Total seats must be greater than 0')
      .optional(),
    price: z
      .number({ message: 'Price must be a number' })
      .min(0, 'Price must be 0 or greater')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one updatable field is required',
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
