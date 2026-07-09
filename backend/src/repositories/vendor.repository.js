import { Vendor } from '../models/vendor.model.js';

export const vendorRepository = {
  async findAll({ filters = {}, page = 1, limit = 20, sort = 'name' } = {}) {
    const query = {};

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { name: searchRegex },
        { location: searchRegex },
      ];
    }

    const skip = (page - 1) * limit;

    const [vendors, total] = await Promise.all([
      Vendor.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Vendor.countDocuments(query),
    ]);

    return {
      vendors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  findById(id) {
    return Vendor.findById(id);
  },

  create(data) {
    return Vendor.create(data);
  },

  updateById(id, data) {
    return Vendor.findByIdAndUpdate(id, data, { new: true });
  },

  deleteById(id) {
    return Vendor.findByIdAndDelete(id);
  },
};
