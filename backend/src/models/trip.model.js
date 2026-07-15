import mongoose from 'mongoose';

export const TRIP_STATUSES = {
  PLANNING: 'PLANNING',
  VENDOR_DISCUSSION: 'VENDOR_DISCUSSION',
  QUOTE_READY: 'QUOTE_READY',
  WAITING_PAYMENT: 'WAITING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  TRAVEL_STARTED: 'TRAVEL_STARTED',
  TRAVEL_COMPLETED: 'TRAVEL_COMPLETED',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
  ARCHIVED: 'ARCHIVED',
};

export const TRIP_STATUS_LIST = Object.values(TRIP_STATUSES);

const routeStopSchema = new mongoose.Schema({
  destinationName: { type: String, required: true, trim: true },
  arrivalDate: { type: Date },
  departureDate: { type: Date },
  nights: { type: Number, default: 1 },
  notes: { type: String, trim: true },
});

const hotelBookingSchema = new mongoose.Schema({
  destinationName: { type: String, required: true, trim: true },
  hotelName: { type: String, required: true, trim: true },
  roomType: { type: String, trim: true },
  roomCount: { type: Number, default: 1 },
  checkIn: { type: Date },
  checkOut: { type: Date },
  costPrice: { type: Number, default: 0 },
  sellingPrice: { type: Number, default: 0 },
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CANCELLED'], default: 'PENDING' },
});

const cabBookingSchema = new mongoose.Schema({
  providerName: { type: String, trim: true },
  cabType: { type: String, trim: true },
  startDate: { type: Date },
  endDate: { type: Date },
  driverName: { type: String, trim: true },
  driverPhone: { type: String, trim: true },
  vehicleNumber: { type: String, trim: true },
  costPrice: { type: Number, default: 0 },
  sellingPrice: { type: Number, default: 0 },
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'CANCELLED'], default: 'PENDING' },
  notes: { type: String, trim: true },
});

const paymentEntrySchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  paymentMode: { type: String, required: true, trim: true }, // UPI, GPay, Cash, Bank Transfer, Card, etc.
  referenceNumber: { type: String, trim: true },
  status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'SUCCESS' },
  notes: { type: String, trim: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const timelineEntrySchema = new mongoose.Schema({
  action: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const tripSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
    },
    tripId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: TRIP_STATUS_LIST,
      default: TRIP_STATUSES.PLANNING,
      index: true,
    },
    travelDates: {
      from: { type: Date },
      to: { type: Date },
    },
    numberOfAdults: {
      type: Number,
      default: 1,
      min: 1,
    },
    numberOfChildren: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      default: 0, // Trip package selling price to customer
    },
    totalPaid: {
      type: Number,
      default: 0, // Sum of all success payments
    },
    route: [routeStopSchema],
    hotels: [hotelBookingSchema],
    cab: cabBookingSchema,
    payments: [paymentEntrySchema],
    notes: [noteSchema],
    timeline: [timelineEntrySchema],
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

tripSchema.index({ createdAt: -1 });
tripSchema.index({ name: 'text', tripId: 'text' });

tripSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj.__v;
  return obj;
};

export const Trip = mongoose.model('Trip', tripSchema);
