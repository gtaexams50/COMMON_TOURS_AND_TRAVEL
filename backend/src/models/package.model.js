import mongoose from 'mongoose';

export const PACKAGE_STATUSES = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
};

export const PACKAGE_STATUS_LIST = Object.values(PACKAGE_STATUSES);

export const PACKAGE_CATEGORIES = [
  'Religious Tours',
  'Family Tours',
  'Honeymoon Tours',
  'Adventure Tours',
  'Hill Stations',
  'Beach Holidays',
  'Wildlife Tours',
  'Custom Tours',
];

const routeStopSchema = new mongoose.Schema({
  destinationName: { type: String, required: true, trim: true },
  nights: { type: Number, default: 1, min: 0 },
});

const activitySchema = new mongoose.Schema({
  type: { type: String, enum: ['Sightseeing', 'Transfer', 'Meal', 'Adventure', 'Free Time'], required: true },
  title: { type: String, required: true, trim: true },
  time: { type: String, trim: true },
  description: { type: String, trim: true },
  image: { type: String, trim: true },
});

const itineraryDaySchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  destination: { type: String, trim: true },
  hotel: { type: String, trim: true },
  meals: [{ type: String, trim: true }], // Breakfast, Lunch, Dinner, etc.
  image: { type: String, trim: true },
  mapLink: { type: String, trim: true },
  activities: [activitySchema],
});

const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      trim: true,
    },
    overview: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: PACKAGE_CATEGORIES,
      required: true,
    },
    duration: {
      nights: { type: Number, default: 1, min: 0 },
      days: { type: Number, default: 2, min: 1 },
    },
    startingLocation: {
      type: String,
      trim: true,
    },
    endingLocation: {
      type: String,
      trim: true,
    },
    highlights: [{ type: String, trim: true }],
    coverImage: {
      type: String, // Cloudinary URL
      trim: true,
    },
    bannerImage: {
      type: String, // Cloudinary URL
      trim: true,
    },
    gallery: [{ type: String, trim: true }], // Cloudinary URLs
    route: [routeStopSchema],
    itinerary: [itineraryDaySchema],
    inclusions: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],
    policies: {
      booking: { type: String, trim: true },
      cancellation: { type: String, trim: true },
      refund: { type: String, trim: true },
      terms: { type: String, trim: true },
      notes: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: PACKAGE_STATUS_LIST,
      default: PACKAGE_STATUSES.DRAFT,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isTopPackage: {
      type: Boolean,
      default: false,
      index: true,
    },
    dealDiscount: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      default: 0,
    },
    hotels: [{
      type: String,
      trim: true,
    }],
    vehicles: [{
      type: String,
      trim: true,
    }],
    faqs: [{
      question: { type: String, trim: true },
      answer: { type: String, trim: true },
    }],
  },
  {
    timestamps: true,
  }
);

packageSchema.index({ createdAt: -1 });
packageSchema.index({ name: 'text', startingLocation: 'text', category: 'text' });

packageSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj.__v;
  return obj;
};

export const Package = mongoose.model('Package', packageSchema);
