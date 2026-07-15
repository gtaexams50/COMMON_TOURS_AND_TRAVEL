import { Trip } from '../models/trip.model.js';

export const tripRepository = {
  /**
   * Find all trips with filters, pagination, and sorting.
   */
  async findAll({ filters = {}, page = 1, limit = 20, sort = '-createdAt' } = {}) {
    const query = {};

    if (filters.status) {
      if (filters.status === 'active') {
        query.status = { $nin: ['CLOSED', 'CANCELLED', 'ARCHIVED'] };
      } else {
        query.status = filters.status;
      }
    }
    if (filters.paymentPending === 'true' || filters.paymentPending === true) {
      query.status = { $nin: ['CANCELLED', 'ARCHIVED'] };
      query.$expr = { $gt: ['$totalPrice', '$totalPaid'] };
    }
    if (filters.customerId) {
      query.customerId = filters.customerId;
    }
    if (filters.search) {
      // Direct text search or match tripId or name
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { tripId: searchRegex },
        { name: searchRegex },
      ];
    }
    if (filters.fromDate || filters.toDate) {
      query['travelDates.from'] = {};
      if (filters.fromDate) query['travelDates.from'].$gte = new Date(filters.fromDate);
      if (filters.toDate) query['travelDates.from'].$lte = new Date(filters.toDate);
    }

    const skip = (page - 1) * limit;

    const [trips, total] = await Promise.all([
      Trip.find(query)
        .populate('customerId', 'name phone email')
        .populate('assignedTo', 'name email')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Trip.countDocuments(query),
    ]);

    return {
      trips,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  findById(id) {
    return Trip.findById(id)
      .populate('customerId', 'name phone email address emergencyContact')
      .populate('leadId', 'name phone source')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('notes.createdBy', 'name email')
      .populate('payments.createdBy', 'name email')
      .populate('timeline.performedBy', 'name email');
  },

  findByCustomerId(customerId) {
    return Trip.find({ customerId })
      .populate('assignedTo', 'name email')
      .sort('-createdAt')
      .lean();
  },

  create(data) {
    return Trip.create(data);
  },

  updateById(id, data) {
    return Trip.findByIdAndUpdate(id, data, { new: true })
      .populate('customerId', 'name phone email')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');
  },

  deleteById(id) {
    return Trip.findByIdAndDelete(id);
  },

  async addPayment(id, payment) {
    return Trip.findByIdAndUpdate(
      id,
      { $push: { payments: payment } },
      { new: true }
    );
  },

  async addTimelineEntry(id, entry) {
    return Trip.findByIdAndUpdate(
      id,
      { $push: { timeline: entry } },
      { new: true }
    );
  },

  async addNote(id, note) {
    return Trip.findByIdAndUpdate(
      id,
      { $push: { notes: note } },
      { new: true }
    ).populate('notes.createdBy', 'name email');
  },

  async searchTrips(query, limit = 5) {
    const searchRegex = new RegExp(query, 'i');
    return Trip.find({
      $or: [
        { tripId: searchRegex },
        { name: searchRegex },
      ],
    })
      .limit(limit)
      .select('name tripId status travelDates customerId')
      .populate('customerId', 'name phone')
      .lean();
  },

  async countByStatus(status) {
    return Trip.countDocuments({ status });
  },

  async countTotal() {
    return Trip.countDocuments();
  },

  /**
   * getDashboardStats — trip KPIs for the admin dashboard.
   * @param {Date} [from] - filter createdAt >= from
   * @param {Date} [to]   - filter createdAt <= to
   */
  async getDashboardStats({ from, to } = {}) {
    const dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) {
        const toEnd = new Date(to);
        toEnd.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = toEnd;
      }
    }

    const activeStatuses = ['PLANNING', 'VENDOR_DISCUSSION', 'QUOTE_READY', 'WAITING_PAYMENT', 'CONFIRMED', 'TRAVEL_STARTED'];

    const [totalTrips, pendingTrips, paymentPendingCount] = await Promise.all([
      // Total trips in the date window
      Trip.countDocuments({ ...dateFilter }),

      // Pending = not closed / cancelled / archived
      Trip.countDocuments({ ...dateFilter, status: { $nin: ['CLOSED', 'CANCELLED', 'ARCHIVED'] } }),

      // Payment pending: totalPrice > totalPaid (excludes cancelled/archived)
      Trip.countDocuments({
        ...dateFilter,
        status: { $nin: ['CANCELLED', 'ARCHIVED'] },
        $expr: { $gt: ['$totalPrice', '$totalPaid'] },
      }),
    ]);

    return { totalTrips, pendingTrips, paymentPendingCount };
  },
};
