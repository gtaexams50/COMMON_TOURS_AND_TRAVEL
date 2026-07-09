import { z } from 'zod';
import { PACKAGE_CATEGORIES, PACKAGE_STATUS_LIST } from '../models/package.model.js';

export const createPackageSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  shortDescription: z.string().max(500).optional().or(z.literal('')),
  overview: z.string().optional().or(z.literal('')),
  category: z.enum(PACKAGE_CATEGORIES, { errorMap: () => ({ message: 'Invalid category' }) }),
  duration: z.object({
    nights: z.coerce.number().int().min(0).default(1),
    days: z.coerce.number().int().min(1).default(2),
  }),
  startingLocation: z.string().min(1, 'Starting location is required').max(100),
  endingLocation: z.string().min(1, 'Ending location is required').max(100),
  highlights: z.array(z.string().max(200)).max(15).optional(),
  coverImage: z.string().optional().or(z.literal('')),
  bannerImage: z.string().optional().or(z.literal('')),
  gallery: z.array(z.string()).optional(),
  route: z
    .array(
      z.object({
        destinationName: z.string().min(1, 'Destination stops require a name'),
        nights: z.coerce.number().int().min(0).default(1),
      })
    )
    .optional(),
  itinerary: z
    .array(
      z.object({
        dayNumber: z.coerce.number().int().min(1),
        title: z.string().min(1, 'Day title is required').max(150),
        description: z.string().min(1, 'Day description is required').max(3000),
        meals: z.array(z.string()).optional(),
        destination: z.string().optional().or(z.literal('')),
        hotel: z.string().optional().or(z.literal('')),
        image: z.string().optional().or(z.literal('')),
        mapLink: z.string().optional().or(z.literal('')),
        activities: z
          .array(
            z.object({
              type: z.enum(['Sightseeing', 'Transfer', 'Meal', 'Adventure', 'Free Time']),
              title: z.string().min(1, 'Activity title is required').max(150),
              time: z.string().optional().or(z.literal('')),
              description: z.string().optional().or(z.literal('')),
              image: z.string().optional().or(z.literal('')),
            })
          )
          .optional(),
      })
    )
    .optional(),
  inclusions: z.array(z.string().max(200)).optional(),
  exclusions: z.array(z.string().max(200)).optional(),
  policies: z
    .object({
      booking: z.string().optional().or(z.literal('')),
      cancellation: z.string().optional().or(z.literal('')),
      refund: z.string().optional().or(z.literal('')),
      terms: z.string().optional().or(z.literal('')),
      notes: z.string().optional().or(z.literal('')),
    })
    .optional(),
  status: z.enum(PACKAGE_STATUS_LIST).optional(),
  isTopPackage: z.union([z.boolean(), z.string().transform(v => v === 'true')]).optional(),
  dealDiscount: z.string().max(100).optional().or(z.literal('')),
  price: z.coerce.number().optional().default(0),
  hotels: z.array(z.string()).optional(),
  vehicles: z.array(z.string()).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().optional().or(z.literal('')),
        answer: z.string().optional().or(z.literal('')),
      })
    )
    .optional(),
});

export const updatePackageSchema = createPackageSchema.partial();

export const packageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(PACKAGE_STATUS_LIST).optional(),
  category: z.string().optional(),
  search: z.string().max(100).optional(),
  sort: z.string().max(50).optional(),
});
