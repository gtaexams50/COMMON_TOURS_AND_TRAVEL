import { z } from 'zod';

export const updateCustomerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  phone: z.string().min(5, 'Phone must be at least 5 characters').max(20).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  address: z.string().max(500).optional().or(z.literal('')),
  emergencyContact: z
    .object({
      name: z.string().max(100).optional().or(z.literal('')),
      phone: z.string().max(20).optional().or(z.literal('')),
      relation: z.string().max(50).optional().or(z.literal('')),
    })
    .optional(),
});

export const customerNoteSchema = z.object({
  text: z.string().min(1, 'Note text is required').max(2000),
});

export const customerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  search: z.string().max(100).optional(),
  sort: z.string().max(50).optional(),
});
