import mongoose from 'mongoose';

export const VENDOR_TYPES = {
  HOTEL: 'HOTEL',
  CAB_OPERATOR: 'CAB_OPERATOR',
  ACTIVITY_PROVIDER: 'ACTIVITY_PROVIDER',
};

export const VENDOR_TYPE_LIST = Object.values(VENDOR_TYPES);

const vendorSchema = new mongoose.Schema(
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
    location: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: VENDOR_TYPE_LIST,
      required: true,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

vendorSchema.index({ name: 'text', location: 'text' });

vendorSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj.__v;
  return obj;
};

export const Vendor = mongoose.model('Vendor', vendorSchema);
