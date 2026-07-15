import { tripRepository } from '../repositories/trip.repository.js';
import { customerRepository } from '../repositories/customer.repository.js';
import { TRIP_STATUSES } from '../models/trip.model.js';
import { ApiError } from '../utils/api-error.js';

export const tripService = {
  /**
   * Create a new trip. Generates unique tripId and links to Customer.
   */
  async createTrip(data, userId) {
    const customer = await customerRepository.findById(data.customerId);
    if (!customer) {
      throw ApiError.notFound('Customer not found');
    }

    // Generate unique Trip ID: TRIP-YYYY-XXXX
    const year = new Date().getFullYear();
    const count = await tripRepository.countTotal();
    const nextNumber = String(count + 1).padStart(4, '0');
    const tripId = `TRIP-${year}-${nextNumber}`;

    const tripData = {
      ...data,
      tripId,
      createdBy: userId,
      status: TRIP_STATUSES.PLANNING,
      timeline: [
        {
          action: 'TRIP_CREATED',
          description: `Trip planning started with ID ${tripId}`,
          performedBy: userId,
        },
      ],
    };

    const trip = await tripRepository.create(tripData);

    // Link trip to Customer profile
    await customerRepository.addTrip(customer._id, trip._id);

    return tripRepository.findById(trip._id);
  },

  /**
   * Get all trips with pagination and filters.
   */
  async getAllTrips(queryParams) {
    const { page, limit, sort, ...filters } = queryParams;
    return tripRepository.findAll({ filters, page, limit, sort });
  },

  /**
   * Get single trip by ID.
   */
  async getTripById(id) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }
    return trip;
  },

  /**
   * Update general trip details (route planner stops, dates, travellers).
   */
  async updateTrip(id, data, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const updated = await tripRepository.updateById(id, data);

    await tripRepository.addTimelineEntry(id, {
      action: 'TRIP_UPDATED',
      description: 'Trip details or itinerary route stops updated',
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Update trip status.
   */
  async updateStatus(id, status, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const oldStatus = trip.status;
    if (oldStatus === status) {
      throw ApiError.badRequest('Trip is already in this status');
    }

    const updated = await tripRepository.updateById(id, { status });

    await tripRepository.addTimelineEntry(id, {
      action: 'STATUS_CHANGED',
      description: `Trip status changed from ${oldStatus} to ${status}`,
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Add manual payment entry and update totalPaid.
   */
  async addPaymentEntry(id, paymentData, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const payment = {
      ...paymentData,
      status: 'SUCCESS',
      createdBy: userId,
    };

    // Calculate new totalPaid
    const newTotalPaid = (trip.totalPaid || 0) + payment.amount;

    const updated = await tripRepository.updateById(id, {
      $push: { payments: payment },
      totalPaid: newTotalPaid,
    });

    await tripRepository.addTimelineEntry(id, {
      action: 'PAYMENT_RECEIVED',
      description: `Recorded manual payment of ₹${payment.amount} via ${payment.paymentMode}`,
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Update hotel bookings.
   */
  async updateHotels(id, { hotels }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const updated = await tripRepository.updateById(id, { hotels });

    await tripRepository.addTimelineEntry(id, {
      action: 'HOTELS_UPDATED',
      description: 'Hotel assignments and costings updated',
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Update cab booking details.
   */
  async updateCab(id, { cab }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const updated = await tripRepository.updateById(id, { cab });

    await tripRepository.addTimelineEntry(id, {
      action: 'CAB_UPDATED',
      description: 'Cab vendor assignment and costs updated',
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Add a trip note.
   */
  async addTripNote(id, { text }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    const updated = await tripRepository.addNote(id, {
      text,
      createdBy: userId,
    });

    await tripRepository.addTimelineEntry(id, {
      action: 'NOTE_ADDED',
      description: 'Internal note added to trip',
      performedBy: userId,
    });

    return updated;
  },

  /**
   * Get trip stats for operational dashboard.
   */
  async getTripStats() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date();
    endOfWeek.setDate(endOfWeek.getDate() + 7);
    endOfWeek.setHours(23, 59, 59, 999);

    const [todayStarting, weekStarting, pendingQuotes] = await Promise.all([
      Trip.countDocuments({
        'travelDates.from': { $gte: startOfToday, $lte: endOfToday },
        status: { $nin: ['CANCELLED'] },
      }),
      Trip.countDocuments({
        'travelDates.from': { $gte: startOfToday, $lte: endOfWeek },
        status: { $nin: ['CANCELLED'] },
      }),
      Trip.countDocuments({ status: TRIP_STATUSES.QUOTE_READY }),
    ]);

    return {
      todayStarting,
      weekStarting,
      pendingQuotes,
    };
  },

  async getDashboardStats({ from, to } = {}) {
    return tripRepository.getDashboardStats({ from, to });
  },
};
