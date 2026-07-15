import { z } from 'zod';
import { TRIP_STATUS_LIST } from '../models/trip.model.js';

export const createTripSchema = z.object({
  customerId: z.string().min(24, 'Valid customerId required'),
  leadId: z.string().min(24).optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  travelDates: z.object({
    from: z.string().datetime(),
    to: z.string().datetime(),
  }),
  numberOfAdults: z.coerce.number().int().min(1).default(1),
  numberOfChildren: z.coerce.number().int().min(0).default(0),
  totalPrice: z.coerce.number().min(0).default(0),
});

export const updateTripSchema = z.object({
  name: z.string().min(2).max(150).optional(),
  travelDates: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
  }).optional(),
  numberOfAdults: z.coerce.number().int().min(1).optional(),
  numberOfChildren: z.coerce.number().int().min(0).optional(),
  totalPrice: z.coerce.number().min(0).optional(),
  route: z.array(
    z.object({
      destinationName: z.string().min(1, 'Destination stops require a name'),
      arrivalDate: z.string().optional().or(z.literal('')),
      departureDate: z.string().optional().or(z.literal('')),
      nights: z.coerce.number().int().min(0).default(1),
      notes: z.string().optional().or(z.literal('')),
    })
  ).optional(),
});

export const updateTripStatusSchema = z.object({
  status: z.enum(TRIP_STATUS_LIST),
});

export const updateTripHotelsSchema = z.object({
  hotels: z.array(
    z.object({
      destinationName: z.string().min(1, 'Destination is required'),
      hotelName: z.string().min(1, 'Hotel Name is required'),
      roomType: z.string().optional().or(z.literal('')),
      roomCount: z.coerce.number().int().min(1).default(1),
      checkIn: z.string().optional().or(z.literal('')),
      checkOut: z.string().optional().or(z.literal('')),
      costPrice: z.coerce.number().min(0).default(0),
      sellingPrice: z.coerce.number().min(0).default(0),
      status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).default('PENDING'),
    })
  ),
});

export const updateTripCabSchema = z.object({
  cab: z.object({
    providerName: z.string().optional().or(z.literal('')),
    cabType: z.string().optional().or(z.literal('')),
    startDate: z.string().optional().or(z.literal('')),
    endDate: z.string().optional().or(z.literal('')),
    driverName: z.string().optional().or(z.literal('')),
    driverPhone: z.string().optional().or(z.literal('')),
    vehicleNumber: z.string().optional().or(z.literal('')),
    costPrice: z.coerce.number().min(0).default(0),
    sellingPrice: z.coerce.number().min(0).default(0),
    status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).default('PENDING'),
    notes: z.string().optional().or(z.literal('')),
  }),
});

export const addTripPaymentSchema = z.object({
  amount: z.coerce.number().min(1, 'Payment amount must be greater than 0'),
  date: z.string().optional(),
  paymentMode: z.string().min(1, 'Payment mode is required'), // e.g. Cash, Card, UPI, GPay, etc.
  referenceNumber: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

export const tripNoteSchema = z.object({
  text: z.string().min(1, 'Note text is required').max(2000),
});

export const tripQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().optional(),
  paymentPending: z.string().optional(),
  customerId: z.string().optional(),
  search: z.string().max(100).optional(),
  sort: z.string().max(50).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});
