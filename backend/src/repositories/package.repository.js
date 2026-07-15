import { Package } from '../models/package.model.js';

export const packageRepository = {
  /**
   * Find all packages with filters, pagination, and sorting.
   */
  async findAll({ filters = {}, page = 1, limit = 20, sort = '-createdAt' } = {}) {
    const query = {};

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { name: searchRegex },
        { startingLocation: searchRegex },
      ];
    }

    const skip = (page - 1) * limit;

    const [packages, total] = await Promise.all([
      Package.find(query)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Package.countDocuments(query),
    ]);

    return {
      packages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  findById(id) {
    return Package.findById(id).populate('createdBy', 'name email');
  },

  findBySlug(slug) {
    return Package.findOne({ slug }).populate('createdBy', 'name email');
  },

  create(data) {
    return Package.create(data);
  },

  updateById(id, data) {
    return Package.findByIdAndUpdate(id, data, { new: true });
  },

  deleteById(id) {
    return Package.findByIdAndDelete(id);
  },

  async searchPackages(query, limit = 5) {
    const searchRegex = new RegExp(query, 'i');
    return Package.find({
      $or: [
        { name: searchRegex },
        { startingLocation: searchRegex },
        { category: searchRegex },
      ],
    })
      .limit(limit)
      .select('name slug category duration coverImage')
      .lean();
  },
};
