import { z } from 'zod';
import { VENDOR_TYPE_LIST } from '../models/vendor.model.js';

export const createVendorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(5, 'Phone must be at least 5 characters').max(20),
  location: z.string().min(2, 'Location must be at least 2 characters').max(150),
  type: z.enum(VENDOR_TYPE_LIST, { errorMap: () => ({ message: 'Invalid vendor type' }) }),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

export const updateVendorSchema = createVendorSchema.partial();

export const vendorQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(VENDOR_TYPE_LIST).optional(),
  search: z.string().max(100).optional(),
  sort: z.string().max(50).optional(),
});
