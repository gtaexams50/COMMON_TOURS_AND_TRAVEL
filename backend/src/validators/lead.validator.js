import { z } from 'zod';
import { LEAD_STATUS_LIST } from '../models/lead.model.js';

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(5, 'Phone must be at least 5 characters').max(20),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  destination: z.string().min(1, 'Destination is required').max(200),
  numberOfAdults: z.coerce.number().int().min(1).default(1),
  numberOfChildren: z.coerce.number().int().min(0).default(0),
  travelDates: z
    .object({
      from: z.string().optional().or(z.literal('')),
      to: z.string().optional().or(z.literal('')),
    })
    .optional(),
  numberOfDays: z.coerce.number().int().min(1).default(1),
  budget: z.coerce.number().optional(),
  notes: z.string().max(2000).optional().or(z.literal('')),
  assignedTo: z.string().min(24).optional().or(z.literal('')),
  status: z.enum(LEAD_STATUS_LIST).optional(),
  referralNo: z.string().optional().or(z.literal('')),
  appliedCoupon: z.string().optional().or(z.literal('')),
});

export const updateLeadSchema = createLeadSchema.partial();

export const updateLeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUS_LIST),
});

export const addItineraryDaySchema = z.object({
  title: z.string().min(1, 'Day title is required').max(200),
});

export const addItineraryItemSchema = z.object({
  type: z.enum(['HOTEL', 'CAB', 'ACTIVITY', 'MEALS', 'TRANSFER', 'SIGHTSEEING', 'CUSTOM']),
  time: z.string().optional().or(z.literal('')),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional().or(z.literal('')),
  icon: z.string().optional().or(z.literal('')),
  componentDetails: z.object({
    hotelCategory: z.string().optional().or(z.literal('')),
    roomType: z.string().optional().or(z.literal('')),
    roomCount: z.coerce.number().int().min(1).optional(),
    nights: z.coerce.number().int().min(1).optional(),
    mealPlan: z.string().optional().or(z.literal('')),
    preferredArea: z.string().optional().or(z.literal('')),
    customerNotes: z.string().optional().or(z.literal('')),
    hotelName: z.string().optional().or(z.literal('')),
    vendorName: z.string().optional().or(z.literal('')),
    vendorId: z.string().min(24).optional().or(z.literal('')),
    actualCost: z.coerce.number().min(0).optional(),
    bookingStatus: z.enum(['Pending', 'Booked', 'Confirmed', 'Cancelled']).optional(),
    confirmationNumber: z.string().optional().or(z.literal('')),
    internalNotes: z.string().optional().or(z.literal('')),

    // Cab
    vehicleType: z.string().optional().or(z.literal('')),
    pickup: z.string().optional().or(z.literal('')),
    drop: z.string().optional().or(z.literal('')),
    numberOfDays: z.coerce.number().int().min(1).optional(),
    customerPreferences: z.string().optional().or(z.literal('')),
    driverName: z.string().optional().or(z.literal('')),
    driverPhone: z.string().optional().or(z.literal('')),
    vehicleNumber: z.string().optional().or(z.literal('')),

    // Activity
    activityName: z.string().optional().or(z.literal('')),
    customerPrice: z.coerce.number().min(0).optional(),
    vendorCost: z.coerce.number().min(0).optional(),

    // Supplier payments
    paidAmount: z.coerce.number().min(0).optional(),
    remainingAmount: z.coerce.number().min(0).optional(),
    advanceAmount: z.coerce.number().min(0).optional(),
    paidBy: z.enum(['Company', 'Client']).optional(),
    payments: z.array(z.any()).optional(),
    billingLogs: z.array(z.any()).optional(),
  }).optional(),
});

export const addExpenseSchema = z.object({
  label: z.string().min(1, 'Expense label is required'),
  category: z.string().optional(),
  vendorName: z.string().optional().or(z.literal('')),
  vendorId: z.string().min(24).optional().or(z.literal('')),
  costPrice: z.coerce.number().min(0).default(0),
  notes: z.string().optional().or(z.literal('')),
});

export const addTransactionSchema = z.object({
  type: z.enum(['CLIENT_PAYMENT', 'CLIENT_DIRECT_VENDOR', 'COMPANY_VENDOR']),
  amount: z.coerce.number().min(0, 'Amount must be at least 0'),
  paymentDate: z.string().optional().or(z.literal('')),
  paymentMode: z.string().optional().or(z.literal('')),
  transactionReference: z.string().optional().or(z.literal('')),
  componentId: z.string().optional().or(z.literal('')),
  componentTitle: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

export const updatePaymentDetailsSchema = z.object({
  packagePrice: z.coerce.number().min(0).optional(),
  advanceAmount: z.coerce.number().min(0).optional(),
  paymentDate: z.string().optional().or(z.literal('')),
  paymentMode: z.string().optional().or(z.literal('')),
  transactionReference: z.string().optional().or(z.literal('')),
});

export const leadQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().optional(),
  paymentPending: z.string().optional(),
  assignedTo: z.string().optional(),
  search: z.string().max(100).optional(),
  sort: z.string().max(50).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});
