import mongoose from 'mongoose';

const uiSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'user-ui',
    },
    value: {
      headOffice: { type: String, required: true },
      branchOffice: { type: String, required: true },
      gujaratOffice: { type: String, required: true },
      gujaratMapLink: { type: String, required: true },
      mapLink: { type: String, required: true },
      phoneNumbers: { type: String, required: true },
      emailAddress: { type: String, required: true },
      teamMembers: [
        {
          name: { type: String, required: true },
          role: { type: String, required: true },
          subrole: { type: String, required: true },
          initials: { type: String, required: true },
          phone: { type: String, required: true },
          email: { type: String, required: true },
          color: { type: String, required: true },
          textColor: { type: String, required: true },
        },
      ],
      transportFleet: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true },
          features: [{ type: String, required: true }],
          images: [{ type: String, required: true }],
        },
      ],
      galleryImages: [{ type: String, required: true }],
      regions: [
        {
          name: { type: String, required: true },
          image: { type: String, required: true },
          discount: { type: String, default: '' },
          destinations: [{ type: String, required: true }],
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

uiSettingSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj.__v;
  return obj;
};

export const UiSetting = mongoose.model('UiSetting', uiSettingSchema);
