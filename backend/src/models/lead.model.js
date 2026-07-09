import mongoose from 'mongoose';

export const LEAD_STATUSES = {
  NEW_LEAD: 'New Lead',
  CONTACTED: 'Contacted',
  QUOTATION_SENT: 'Quotation Sent',
  NEGOTIATING: 'Negotiating',
  FOLLOW_UP: 'Follow Up',
  CONFIRMED_CUSTOMER: 'Confirmed Customer',
  CANCELLED: 'Cancelled',
};

export const LEAD_STATUS_LIST = Object.values(LEAD_STATUSES);

const itineraryItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['HOTEL', 'CAB', 'ACTIVITY', 'MEALS', 'TRANSFER', 'SIGHTSEEING', 'CUSTOM'],
    required: true,
  },
  time: { type: String },
  title: { type: String, required: true },
  description: { type: String },
  icon: { type: String },
  // Component Details initially holds preferences and later holds vendor confirmations and costs
  componentDetails: {
    hotelCategory: { type: String }, // 2 Star, 3 Star, 4 Star, 5 Star, Luxury
    roomType: { type: String }, // Standard, Deluxe, Super Deluxe, Suite
    roomCount: { type: Number },
    nights: { type: Number },
    mealPlan: { type: String }, // EP, CP, MAP, AP
    preferredArea: { type: String },
    customerNotes: { type: String },
    hotelName: { type: String },
    vendorName: { type: String },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    actualCost: { type: Number, default: 0 },
    bookingStatus: { type: String, enum: ['Pending', 'Booked', 'Confirmed', 'Cancelled'], default: 'Pending' },
    confirmationNumber: { type: String },
    internalNotes: { type: String },

    // Cab fields
    vehicleType: { type: String },
    pickup: { type: String },
    drop: { type: String },
    numberOfDays: { type: Number },
    customerPreferences: { type: String },
    driverName: { type: String },
    driverPhone: { type: String },
    vehicleNumber: { type: String },

    // Activity fields
    activityName: { type: String },
    customerPrice: { type: Number, default: 0 },
    vendorCost: { type: Number, default: 0 },

    // Supplier payment tracking fields
    paidAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    advanceAmount: { type: Number, default: 0 },
  },
});

const dayItinerarySchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  title: { type: String, required: true },
  notes: { type: String, default: '' },
  items: [itineraryItemSchema],
});

const expenseEntrySchema = new mongoose.Schema({
  label: { type: String, required: true },
  category: {
    type: String,
    enum: [
      'Hotel',
      'Cab',
      'Activities',
      'Meals',
      'Fuel',
      'Toll',
      'Parking',
      'Permits',
      'Driver Allowance',
      'Taxes',
      'Miscellaneous',
    ],
    required: true,
  },
  vendorName: { type: String },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  costPrice: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });

const timelineEntrySchema = new mongoose.Schema({
  action: { type: String, required: true },
  description: { type: String },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    numberOfAdults: {
      type: Number,
      required: true,
      min: 1,
    },
    numberOfChildren: {
      type: Number,
      default: 0,
      min: 0,
    },
    travelDates: {
      from: { type: Date },
      to: { type: Date },
    },
    numberOfDays: {
      type: Number,
      required: true,
      min: 1,
    },
    budget: {
      type: Number,
    },
    notes: {
      type: String,
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    status: {
      type: String,
      enum: LEAD_STATUS_LIST,
      default: LEAD_STATUSES.NEW_LEAD,
      index: true,
    },
    // Dynamic itinerary days
    itinerary: [dayItinerarySchema],
    // Costing & Expense tracking
    expenses: [expenseEntrySchema],
    // Pricing details & manual payments ledger
    packagePrice: {
      type: Number,
      default: 0,
    },
    advanceAmount: {
      type: Number,
      default: 0,
    },
    paymentDate: {
      type: Date,
    },
    paymentMode: {
      type: String,
      trim: true,
    },
    transactionReference: {
      type: String,
      trim: true,
    },
    // Logs timeline
    timeline: [timelineEntrySchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    referralNo: {
      type: String,
      trim: true,
    },
    couponNo: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.pre('save', async function (next) {
  if (this.status === 'Confirmed Customer' && !this.couponNo) {
    let coupon;
    let exists = true;
    while (exists) {
      const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
      coupon = `VEDA-CONF-${rand}`;
      const other = await this.constructor.findOne({ couponNo: coupon });
      if (!other) {
        exists = false;
      }
    }
    this.couponNo = coupon;
  }
  next();
});

leadSchema.index({ createdAt: -1 });
leadSchema.index({ name: 'text', destination: 'text', phone: 'text' });

leadSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj.__v;
  return obj;
};

export const Lead = mongoose.model('Lead', leadSchema);
export { dayItinerarySchema, itineraryItemSchema };
