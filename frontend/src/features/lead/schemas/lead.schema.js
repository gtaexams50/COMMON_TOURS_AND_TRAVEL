import { z } from 'zod';

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(5, 'Phone must be at least 5 characters'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  source: z.string().optional(),
  destination: z.string().optional().or(z.literal('')),
  travelDateFrom: z.string().optional().or(z.literal('')),
  travelDateTo: z.string().optional().or(z.literal('')),
  numberOfAdults: z.coerce.number().int().min(1).optional(),
  numberOfChildren: z.coerce.number().int().min(0).optional(),
  budget: z.string().optional().or(z.literal('')),
  priority: z.string().optional(),
});

export const updateLeadSchema = createLeadSchema.partial();
