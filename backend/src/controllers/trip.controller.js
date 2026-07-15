import { tripService } from '../services/trip.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';

export const tripController = {
  async getAll(req, res) {
    const result = await tripService.getAllTrips(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Trips fetched successfully',
      data: result,
    });
  },

  async getById(req, res) {
    const trip = await tripService.getTripById(req.params.id);
    return sendSuccess(res, {
      message: 'Trip fetched successfully',
      data: { trip },
    });
  },

  async create(req, res) {
    const trip = await tripService.createTrip(req.validatedBody, req.user.id);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Trip created successfully',
      data: { trip },
    });
  },

  async update(req, res) {
    const trip = await tripService.updateTrip(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Trip updated successfully',
      data: { trip },
    });
  },

  async updateStatus(req, res) {
    const { status } = req.validatedBody;
    const trip = await tripService.updateStatus(req.params.id, status, req.user.id);
    return sendSuccess(res, {
      message: 'Trip status updated successfully',
      data: { trip },
    });
  },

  async updateHotels(req, res) {
    const trip = await tripService.updateHotels(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Trip hotels updated successfully',
      data: { trip },
    });
  },

  async updateCab(req, res) {
    const trip = await tripService.updateCab(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Trip cab updated successfully',
      data: { trip },
    });
  },

  async addPayment(req, res) {
    const trip = await tripService.addPaymentEntry(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Payment recorded successfully',
      data: { trip },
    });
  },

  async addNote(req, res) {
    const trip = await tripService.addTripNote(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Note added successfully',
      data: { trip },
    });
  },

  async getStats(req, res) {
    const from = req.query.from || undefined;
    const to = req.query.to || undefined;
    const stats = await tripService.getDashboardStats({ from, to });
    return sendSuccess(res, {
      message: 'Trip stats fetched successfully',
      data: { stats },
    });
  },
};
