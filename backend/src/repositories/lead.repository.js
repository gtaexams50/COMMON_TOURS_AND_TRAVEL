import { Lead, LEAD_STATUSES } from '../models/lead.model.js';

export const leadRepository = {
  /**
   * Find all leads with filters, pagination, and sorting.
   */
  async findAll({ filters = {}, page = 1, limit = 20, sort = '-createdAt' } = {}) {
    const query = {};

    if (filters.status) {
      if (filters.status === 'active') {
        query.status = { $in: ['Confirmed', 'Confirmed Customer', LEAD_STATUSES.ONGOING] };
      } else if (filters.status.includes(',')) {
        const statusList = filters.status.split(',');
        if (statusList.includes('Confirmed') && !statusList.includes('Confirmed Customer')) {
          statusList.push('Confirmed Customer');
        }
        query.status = { $in: statusList };
      } else if (filters.status === 'Confirmed') {
        query.status = { $in: ['Confirmed', 'Confirmed Customer'] };
      } else {
        query.status = filters.status;
      }
    }
    
    const isPaymentPendingFilter = filters.paymentPending === 'true' || filters.paymentPending === true;
    if (isPaymentPendingFilter) {
      query.status = { $in: ['Confirmed', 'Confirmed Customer', LEAD_STATUSES.ONGOING, LEAD_STATUSES.CLOSED] };
    }

    if (filters.assignedTo) {
      query.assignedTo = filters.assignedTo;
    }
    if (filters.search) {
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

    if (isPaymentPendingFilter) {
      let allLeads = await Lead.find(query)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort(sort)
        .lean();

      const filterPaymentPending = (lead) => {
        const advanceAmount = Number(lead.advanceAmount) || 0;
        let totalPaidByClient = advanceAmount;
        if (lead.transactions && lead.transactions.length > 0) {
          lead.transactions.forEach((tx) => {
            if (tx.type === 'CLIENT_PAYMENT' || tx.type === 'CLIENT_DIRECT_VENDOR') {
              totalPaidByClient += Number(tx.amount) || 0;
            }
          });
        } else {
          let clientDirectPaid = 0;
          if (lead.itinerary) {
            lead.itinerary.forEach((day) => {
              if (day.items) {
                day.items.forEach((item) => {
                  const details = item.componentDetails || {};
                  if (details.paidBy === 'Client') {
                    clientDirectPaid += (Number(details.advanceAmount) || 0) + (Number(details.paidAmount) || 0);
                  }
                });
              }
            });
          }
          totalPaidByClient += clientDirectPaid;
        }
        return (Number(lead.packagePrice) || 0) > totalPaidByClient;
      };

      const filteredLeads = allLeads.filter(filterPaymentPending);
      const total = filteredLeads.length;
      const skip = (page - 1) * limit;
      const leads = filteredLeads.slice(skip, skip + limit);

      return {
        leads,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } else {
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
    }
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
      Lead.countDocuments({ status: { $in: [LEAD_STATUSES.PENDING, LEAD_STATUSES.CONTACTED] } }),
      Lead.countDocuments({ status: { $in: [LEAD_STATUSES.CONFIRMED, LEAD_STATUSES.ONGOING] } }),
      Lead.countDocuments({
        status: { $in: [LEAD_STATUSES.CONFIRMED, LEAD_STATUSES.ONGOING] },
        'travelDates.from': { $gte: startOfToday },
      }),
      // Pending payments: packagePrice > advanceAmount for confirmed/ongoing customers
      Lead.countDocuments({
        status: { $in: [LEAD_STATUSES.CONFIRMED, LEAD_STATUSES.ONGOING] },
        $expr: { $gt: ['$packagePrice', '$advanceAmount'] },
      }),
      // Aggregate financials for confirmed/ongoing customers
      Lead.aggregate([
        { $match: { status: { $in: [LEAD_STATUSES.CONFIRMED, LEAD_STATUSES.ONGOING] } } },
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

  /**
   * getFinanceReports — aggregated financial data for confirmed/ongoing leads within a date range.
   */
  async getFinanceReports({ fromDate, toDate } = {}) {
    const matchQuery = {
      status: LEAD_STATUSES.CLOSED,
    };

    // Filter by createdAt date range if provided
    if (fromDate || toDate) {
      matchQuery.createdAt = {};
      if (fromDate) matchQuery.createdAt.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.createdAt.$lte = end;
      }
    }

    // Get individual lead records with computed costs
    const leads = await Lead.find(matchQuery)
      .select('name phone email destination status packagePrice advanceAmount itinerary expenses transactions travelDates createdAt')
      .sort('-createdAt')
      .lean();

    // Compute per-lead financials
    const records = leads.map((lead) => {
      // Calculate totalPaidByClient
      const advanceAmount = Number(lead.advanceAmount) || 0;
      let totalPaidByClient = advanceAmount;
      if (lead.transactions && lead.transactions.length > 0) {
        lead.transactions.forEach((tx) => {
          if (tx.type === 'CLIENT_PAYMENT' || tx.type === 'CLIENT_DIRECT_VENDOR') {
            totalPaidByClient += Number(tx.amount) || 0;
          }
        });
      } else {
        let clientDirectPaid = 0;
        if (lead.itinerary) {
          lead.itinerary.forEach((day) => {
            if (day.items) {
              day.items.forEach((item) => {
                const details = item.componentDetails || {};
                if (details.paidBy === 'Client') {
                  clientDirectPaid += (Number(details.advanceAmount) || 0) + (Number(details.paidAmount) || 0);
                }
              });
            }
          });
        }
        totalPaidByClient += clientDirectPaid;
      }

      const revenue = totalPaidByClient;
      const packagePrice = Number(lead.packagePrice) || 0;

      // Sum all itinerary item actual costs + vendor costs
      let itineraryCost = 0;
      (lead.itinerary || []).forEach((day) => {
        (day.items || []).forEach((item) => {
          const details = item.componentDetails || {};
          itineraryCost += (details.actualCost || 0) + (details.vendorCost || 0);
        });
      });

      // Sum misc expenses
      const expensesCost = (lead.expenses || []).reduce((sum, exp) => sum + (exp.costPrice || 0), 0);

      const totalExpenses = itineraryCost + expensesCost;
      const profit = revenue - totalExpenses;
      const profitMargin = revenue > 0 ? ((profit / revenue) * 100) : 0;

      return {
        _id: lead._id,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        destination: lead.destination,
        status: lead.status,
        travelDates: lead.travelDates,
        createdAt: lead.createdAt,
        packagePrice,
        revenue,
        totalExpenses,
        profit,
        profitMargin: Math.round(profitMargin * 100) / 100,
      };
    });

    // Aggregate totals
    const totalRevenue = records.reduce((sum, r) => sum + r.revenue, 0);
    const totalExpenses = records.reduce((sum, r) => sum + r.totalExpenses, 0);
    const totalProfit = records.reduce((sum, r) => sum + r.profit, 0);
    const totalCustomers = records.length;

    return {
      totalRevenue,
      totalExpenses,
      totalProfit,
      totalCustomers,
      records,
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

    const [totalTrips, pendingTrips, activeLeads] = await Promise.all([
      // Total Trips = Confirmed, Confirmed Customer, Ongoing, Closed
      Lead.countDocuments({
        ...dateFilter,
        status: { $in: ['Confirmed', 'Confirmed Customer', LEAD_STATUSES.ONGOING, LEAD_STATUSES.CLOSED] },
      }),

      // Pending Trips = Confirmed, Confirmed Customer, Ongoing (not closed yet)
      Lead.countDocuments({
        ...dateFilter,
        status: { $in: ['Confirmed', 'Confirmed Customer', LEAD_STATUSES.ONGOING] },
      }),

      // Fetch all confirmed/ongoing/closed leads to filter in memory
      Lead.find({
        ...dateFilter,
        status: { $in: ['Confirmed', 'Confirmed Customer', LEAD_STATUSES.ONGOING, LEAD_STATUSES.CLOSED] },
      }).lean(),
    ]);

    let paymentPendingCount = 0;
    activeLeads.forEach((lead) => {
      const advanceAmount = Number(lead.advanceAmount) || 0;
      let totalPaidByClient = advanceAmount;
      if (lead.transactions && lead.transactions.length > 0) {
        lead.transactions.forEach((tx) => {
          if (tx.type === 'CLIENT_PAYMENT' || tx.type === 'CLIENT_DIRECT_VENDOR') {
            totalPaidByClient += Number(tx.amount) || 0;
          }
        });
      } else {
        let clientDirectPaid = 0;
        if (lead.itinerary) {
          lead.itinerary.forEach((day) => {
            if (day.items) {
              day.items.forEach((item) => {
                const details = item.componentDetails || {};
                if (details.paidBy === 'Client') {
                  clientDirectPaid += (Number(details.advanceAmount) || 0) + (Number(details.paidAmount) || 0);
                }
              });
            }
          });
        }
        totalPaidByClient += clientDirectPaid;
      }
      if ((Number(lead.packagePrice) || 0) > totalPaidByClient) {
        paymentPendingCount++;
      }
    });

    return { totalTrips, pendingTrips, paymentPendingCount };
  },
};
