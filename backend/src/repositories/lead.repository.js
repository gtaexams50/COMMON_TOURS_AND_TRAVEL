import { Lead, LEAD_STATUSES } from '../models/lead.model.js';

export const leadRepository = {
  /**
   * Find all leads with filters, pagination, and sorting.
   */
  async findAll({ filters = {}, page = 1, limit = 20, sort = '-createdAt' } = {}) {
    const query = {};

    if (filters.status) {
      query.status = filters.status;
    }
    if (filters.tripFilter === 'booked') {
      query.status = 'Confirmed Customer';
    } else if (filters.tripFilter === 'live') {
      const today = new Date();
      query.status = 'Confirmed Customer';
      query['travelDates.from'] = { $lte: today };
      query['travelDates.to'] = { $gte: today };
    }
    if (filters.assignedTo) {
      query.assignedTo = filters.assignedTo;
    }
    if (filters.budget) {
      query.budget = { $lte: Number(filters.budget) };
    }
    if (filters.search) {
      // Regex search for destination or traveler name
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { name: searchRegex },
        { destination: searchRegex },
        { phone: searchRegex },
      ];
    }
    if (filters.fromDate || filters.toDate) {
      query['travelDates.from'] = {};
      if (filters.fromDate) query['travelDates.from'].$gte = new Date(filters.fromDate);
      if (filters.toDate) query['travelDates.from'].$lte = new Date(filters.toDate);
    }

    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Lead.countDocuments(query),
    ]);

    return {
      leads,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * getStats — calculates dashboard KPIs.
   */
  async getStats() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalCount,
      todayLeadsCount,
      activeLeadsCount,
      confirmedCustomersCount,
      upcomingDeparturesCount,
      pendingPaymentsCount,
      financialAgg,
    ] = await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
      // Active Leads are those not confirmed and not cancelled
      Lead.countDocuments({ status: { $nin: [LEAD_STATUSES.CONFIRMED_CUSTOMER, LEAD_STATUSES.CANCELLED] } }),
      Lead.countDocuments({ status: LEAD_STATUSES.CONFIRMED_CUSTOMER }),
      Lead.countDocuments({
        status: LEAD_STATUSES.CONFIRMED_CUSTOMER,
        'travelDates.from': { $gte: startOfToday },
      }),
      // Pending payments: packagePrice > advanceAmount for confirmed customers
      Lead.countDocuments({
        status: LEAD_STATUSES.CONFIRMED_CUSTOMER,
        $expr: { $gt: ['$packagePrice', '$advanceAmount'] },
      }),
      // Aggregate financials for confirmed customers
      Lead.aggregate([
        { $match: { status: LEAD_STATUSES.CONFIRMED_CUSTOMER } },
        {
          $project: {
            packagePrice: 1,
            advanceAmount: 1,
            // Calculate sum of hotel actualCost, cab actualCost, activity vendorCost, and misc expenses
            totalActualHotelCost: { $sum: '$itinerary.items.componentDetails.actualCost' },
            totalCabCost: '$itinerary.items.componentDetails.actualCost', // Cabs might store inside itinerary too
            totalActivityCost: { $sum: '$itinerary.items.componentDetails.vendorCost' },
            totalMiscCost: { $sum: '$expenses.costPrice' },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$packagePrice' },
            totalHotelCost: { $sum: '$totalActualHotelCost' },
            totalActivityCost: { $sum: '$totalActivityCost' },
            totalMiscCost: { $sum: '$totalMiscCost' },
          },
        },
      ]),
    ]);

    const stats = financialAgg[0] || { totalRevenue: 0, totalHotelCost: 0, totalActivityCost: 0, totalMiscCost: 0 };
    const totalExpenses = (stats.totalHotelCost || 0) + (stats.totalActivityCost || 0) + (stats.totalMiscCost || 0);
    const totalProfit = (stats.totalRevenue || 0) - totalExpenses;

    return {
      todayLeads: todayLeadsCount,
      activeLeads: activeLeadsCount,
      confirmedCustomers: confirmedCustomersCount,
      upcomingDepartures: upcomingDeparturesCount,
      pendingPayments: pendingPaymentsCount,
      totalRevenue: stats.totalRevenue || 0,
      totalExpenses,
      totalProfit,
    };
  },

  findById(id) {
    return Lead.findById(id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('timeline.performedBy', 'name email')
      .populate('expenses.vendorId', 'name phone');
  },

  create(data) {
    return Lead.create(data);
  },

  updateById(id, data, options = {}) {
    return Lead.findByIdAndUpdate(id, data, { new: true, ...options })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('timeline.performedBy', 'name email');
  },

  deleteById(id) {
    return Lead.findByIdAndDelete(id);
  },

  async addTimelineEntry(id, entry) {
    return Lead.findByIdAndUpdate(
      id,
      { $push: { timeline: entry } },
      { new: true }
    );
  },

  async searchLeads(query, limit = 5) {
    const searchRegex = new RegExp(query, 'i');
    return Lead.find({
      $or: [
        { name: searchRegex },
        { destination: searchRegex },
        { phone: searchRegex },
      ],
    })
      .limit(limit)
      .select('name phone destination status')
      .lean();
  },
};
