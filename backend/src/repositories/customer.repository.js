import { Customer } from '../models/customer.model.js';

export const customerRepository = {
  /**
   * Find all customers with filters, pagination, and sorting.
   */
  async findAll({ filters = {}, page = 1, limit = 20, sort = '-createdAt' } = {}) {
    const query = {};

    if (filters.status) {
      query.status = filters.status;
    }
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      Customer.find(query)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Customer.countDocuments(query),
    ]);

    return {
      customers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  findById(id) {
    return Customer.findById(id)
      .populate('leads', 'name phone destination status createdAt')
      .populate('trips', 'name tripId status travelDates totalPrice totalPaid createdAt')
      .populate('createdBy', 'name email')
      .populate('notes.createdBy', 'name email');
  },

  findByPhone(phone) {
    return Customer.findOne({ phone })
      .populate('leads', 'name phone destination status')
      .populate('trips', 'name tripId status travelDates');
  },

  create(data) {
    return Customer.create(data);
  },

  updateById(id, data) {
    return Customer.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'name email');
  },

  addLead(customerId, leadId) {
    return Customer.findByIdAndUpdate(
      customerId,
      { $addToSet: { leads: leadId } },
      { new: true }
    );
  },

  addTrip(customerId, tripId) {
    return Customer.findByIdAndUpdate(
      customerId,
      { $addToSet: { trips: tripId } },
      { new: true }
    );
  },

  async addNote(id, note) {
    return Customer.findByIdAndUpdate(
      id,
      { $push: { notes: note } },
      { new: true }
    ).populate('notes.createdBy', 'name email');
  },

  async searchCustomers(query, limit = 5) {
    return Customer.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit)
      .select('name phone email status')
      .lean();
  },
};
