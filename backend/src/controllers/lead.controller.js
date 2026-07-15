import { leadService } from '../services/lead.service.js';
import { userRepository } from '../repositories/user.repository.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';

export const leadController = {
  async getAll(req, res) {
    const result = await leadService.getAllLeads(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Leads fetched successfully',
      data: result,
    });
  },

  async getStats(req, res) {
    const from = req.query.from || undefined;
    const to = req.query.to || undefined;
    const stats = await leadService.getDashboardStats({ from, to });
    return sendSuccess(res, {
      message: 'Dashboard stats fetched successfully',
      data: stats,
    });
  },

  async getFinanceReports(req, res) {
    const { fromDate, toDate } = req.query;
    const reports = await leadService.getFinanceReports({ fromDate, toDate });
    return sendSuccess(res, {
      message: 'Finance reports fetched successfully',
      data: reports,
    });
  },

  async getAllCoupons(req, res) {
    const coupons = await leadService.getAllActiveCoupons();
    return sendSuccess(res, {
      message: 'Coupons fetched successfully',
      data: coupons,
    });
  },

  async getById(req, res) {
    const lead = await leadService.getLeadById(req.params.id);
    return sendSuccess(res, {
      message: 'Lead fetched successfully',
      data: { lead },
    });
  },

  async create(req, res) {
    // If request is public (no req.user), fallback to developer seed admin ID
    let creatorId = req.user?.id;
    if (!creatorId) {
      const dev = await userRepository.findDeveloper();
      creatorId = dev?._id;
    }

    const lead = await leadService.createLead(req.validatedBody, creatorId);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Lead created successfully',
      data: { lead },
    });
  },

  async update(req, res) {
    const lead = await leadService.updateLead(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Lead updated successfully',
      data: { lead },
    });
  },

  async updateStatus(req, res) {
    const lead = await leadService.updateStatus(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Lead status updated successfully',
      data: { lead },
    });
  },

  /**
   * Day actions
   */
  async addDay(req, res) {
    const lead = await leadService.addItineraryDay(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Day added to itinerary',
      data: { lead },
    });
  },

  async updateDay(req, res) {
    const lead = await leadService.updateItineraryDay(req.params.id, req.params.dayId, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Itinerary day updated',
      data: { lead },
    });
  },

  async deleteDay(req, res) {
    const lead = await leadService.deleteItineraryDay(req.params.id, req.params.dayId, req.user.id);
    return sendSuccess(res, {
      message: 'Day removed from itinerary',
      data: { lead },
    });
  },

  async duplicateDay(req, res) {
    const lead = await leadService.duplicateItineraryDay(req.params.id, req.params.dayId, req.user.id);
    return sendSuccess(res, {
      message: 'Day duplicated successfully',
      data: { lead },
    });
  },

  /**
   * Item actions
   */
  async addItem(req, res) {
    const lead = await leadService.addItineraryItem(req.params.id, req.params.dayId, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Itinerary item added successfully',
      data: { lead },
    });
  },

  async updateItem(req, res) {
    const lead = await leadService.updateItineraryItem(
      req.params.id,
      req.params.dayId,
      req.params.itemId,
      req.validatedBody,
      req.user.id
    );
    return sendSuccess(res, {
      message: 'Itinerary item updated successfully',
      data: { lead },
    });
  },

  async deleteItem(req, res) {
    const lead = await leadService.deleteItineraryItem(
      req.params.id,
      req.params.dayId,
      req.params.itemId,
      req.user.id
    );
    return sendSuccess(res, {
      message: 'Itinerary item removed successfully',
      data: { lead },
    });
  },

  /**
   * Expenses
   */
  async addExpenseEntry(req, res) {
    const lead = await leadService.addExpense(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Expense added to costing ledger',
      data: { lead },
    });
  },

  async updateExpenseEntry(req, res) {
    const lead = await leadService.updateExpense(req.params.id, req.params.expenseId, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Costing ledger expense updated',
      data: { lead },
    });
  },

  async deleteExpenseEntry(req, res) {
    const lead = await leadService.deleteExpense(req.params.id, req.params.expenseId, req.user.id);
    return sendSuccess(res, {
      message: 'Expense removed from costing ledger',
      data: { lead },
    });
  },

  /**
   * Transactions
   */
  async addTransactionEntry(req, res) {
    const lead = await leadService.addTransaction(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Transaction added successfully',
      data: { lead },
    });
  },

  async updateTransactionEntry(req, res) {
    const lead = await leadService.updateTransaction(req.params.id, req.params.transactionId, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Transaction updated successfully',
      data: { lead },
    });
  },

  async deleteTransactionEntry(req, res) {
    const lead = await leadService.deleteTransaction(req.params.id, req.params.transactionId, req.user.id);
    return sendSuccess(res, {
      message: 'Transaction removed successfully',
      data: { lead },
    });
  },

  /**
   * Payments
   */
  async updatePayment(req, res) {
    const lead = await leadService.updatePaymentDetails(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Booking payment ledger details updated',
      data: { lead },
    });
  },

  async remove(req, res) {
    await leadService.deleteLead(req.params.id);
    return sendSuccess(res, {
      message: 'Lead deleted successfully',
    });
  },
};
