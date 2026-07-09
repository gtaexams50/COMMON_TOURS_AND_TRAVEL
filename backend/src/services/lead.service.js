import { leadRepository } from '../repositories/lead.repository.js';
import { LEAD_STATUSES } from '../models/lead.model.js';
import { ApiError } from '../utils/api-error.js';

export const leadService = {
  /**
   * Helper to dynamically calculate and append financial summaries.
   */
  enrichLead(lead) {
    if (!lead) return null;

    const plainLead = typeof lead.toObject === 'function' ? lead.toObject() : lead;

    // 1. Calculate expenses from Itinerary items
    let hotelCosts = 0;
    let cabCosts = 0;
    let activityCosts = 0;

    if (plainLead.itinerary) {
      plainLead.itinerary.forEach((day) => {
        if (day.items) {
          day.items.forEach((item) => {
            const details = item.componentDetails || {};
            if (item.type === 'HOTEL') {
              hotelCosts += (Number(details.actualCost) || 0) * (Number(details.roomCount) || 1);
            } else if (item.type === 'CAB') {
              cabCosts += Number(details.actualCost) || 0;
            } else if (item.type === 'ACTIVITY') {
              activityCosts += Number(details.vendorCost) || 0;
            }
          });
        }
      });
    }

    // 2. Calculate expenses from expense ledger
    let miscCosts = 0;
    if (plainLead.expenses) {
      plainLead.expenses.forEach((exp) => {
        miscCosts += Number(exp.costPrice) || 0;
      });
    }

    const totalExpenses = hotelCosts + cabCosts + activityCosts + miscCosts;
    const packagePrice = Number(plainLead.packagePrice) || 0;
    const profit = packagePrice - totalExpenses;
    const profitPercentage = packagePrice > 0 ? (profit / packagePrice) * 100 : 0;

    const advanceAmount = Number(plainLead.advanceAmount) || 0;
    const remainingAmount = packagePrice - advanceAmount;

    return {
      ...plainLead,
      id: plainLead._id?.toString(),
      totalExpenses,
      profit,
      profitPercentage,
      remainingAmount,
    };
  },

  async createLead(data, userId) {
    const leadData = {
      ...data,
      createdBy: userId,
      status: LEAD_STATUSES.NEW_LEAD,
      timeline: [
        {
          action: 'LEAD_CREATED',
          description: `Lead created for destination: ${data.destination}`,
          performedBy: userId,
        },
      ],
    };

    const lead = await leadRepository.create(leadData);
    return this.enrichLead(lead);
  },

  async getAllLeads(queryParams) {
    const { page, limit, sort, ...filters } = queryParams;
    const result = await leadRepository.findAll({ filters, page, limit, sort });
    result.leads = result.leads.map((l) => this.enrichLead(l));
    return result;
  },

  async getLeadById(id) {
    const lead = await leadRepository.findById(id);
    if (!lead) {
      throw ApiError.notFound('Lead not found');
    }
    return this.enrichLead(lead);
  },

  async updateLead(id, data, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) {
      throw ApiError.notFound('Lead not found');
    }

    const updated = await leadRepository.updateById(id, data);
    await leadRepository.addTimelineEntry(id, {
      action: 'LEAD_UPDATED',
      description: 'Lead metadata updated',
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async updateStatus(id, { status }, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) {
      throw ApiError.notFound('Lead not found');
    }

    const oldStatus = lead.status;
    const updated = await leadRepository.updateById(id, { status });

    await leadRepository.addTimelineEntry(id, {
      action: 'STATUS_CHANGED',
      description: `Lead status changed from "${oldStatus}" to "${status}"`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  /**
   * Package Builder - Day management
   */
  async addItineraryDay(id, { title }, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const nextDayNumber = (lead.itinerary?.length || 0) + 1;
    const day = { dayNumber: nextDayNumber, title, items: [] };

    const updated = await leadRepository.updateById(id, {
      $push: { itinerary: day },
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_UPDATED',
      description: `Added Day ${nextDayNumber}: ${title}`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async updateItineraryDay(id, dayId, { title, dayNumber, notes }, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const setFields = {};
    if (title !== undefined) setFields['itinerary.$[elem].title'] = title;
    if (dayNumber !== undefined) setFields['itinerary.$[elem].dayNumber'] = dayNumber;
    if (notes !== undefined) setFields['itinerary.$[elem].notes'] = notes;

    const updated = await leadRepository.updateById(id, {
      $set: setFields,
    }, {
      arrayFilters: [{ 'elem._id': dayId }],
    });

    return this.enrichLead(updated);
  },

  async deleteItineraryDay(id, dayId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    // Remove day
    const updated = await leadRepository.updateById(id, {
      $pull: { itinerary: { _id: dayId } },
    });

    // Reorder day numbers
    const finalItinerary = (updated.itinerary || []).map((day, idx) => {
      day.dayNumber = idx + 1;
      return day;
    });

    const saved = await leadRepository.updateById(id, { itinerary: finalItinerary });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_UPDATED',
      description: 'Removed a day from itinerary and re-sequenced schedule',
      performedBy: userId,
    });

    return this.enrichLead(saved);
  },

  async duplicateItineraryDay(id, dayId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const dayToClone = lead.itinerary.find((d) => d._id.toString() === dayId);
    if (!dayToClone) throw ApiError.notFound('Itinerary day not found');

    // Clean duplicate IDs
    const clonedItems = dayToClone.items.map((item) => {
      const plainItem = item.toObject();
      delete plainItem._id;
      plainItem.id = `item-${Math.random().toString(36).substr(2, 9)}`;
      return plainItem;
    });

    const nextDayNumber = (lead.itinerary?.length || 0) + 1;
    const clonedDay = {
      dayNumber: nextDayNumber,
      title: `${dayToClone.title} (Copy)`,
      items: clonedItems,
    };

    const updated = await leadRepository.updateById(id, {
      $push: { itinerary: clonedDay },
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_UPDATED',
      description: `Duplicated Day ${dayToClone.dayNumber} into Day ${nextDayNumber}`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  /**
   * Day Builder - Itinerary items inside days
   */
  async addItineraryItem(id, dayId, itemData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const newItem = {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      ...itemData,
    };

    const updated = await leadRepository.updateById(id, {
      $push: { 'itinerary.$[elem].items': newItem },
    }, {
      arrayFilters: [{ 'elem._id': dayId }],
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_ITEM_ADDED',
      description: `Added "${newItem.title}" (${newItem.type}) to itinerary`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async updateItineraryItem(id, dayId, itemId, itemData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $set: {
        'itinerary.$[dayElem].items.$[itemElem]': {
          _id: itemId,
          id: itemData.id || `item-${Math.random().toString(36).substr(2, 9)}`,
          type: itemData.type,
          time: itemData.time,
          title: itemData.title,
          description: itemData.description,
          icon: itemData.icon,
          componentDetails: itemData.componentDetails,
        },
      },
    }, {
      arrayFilters: [
        { 'dayElem._id': dayId },
        { 'itemElem._id': itemId },
      ],
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_ITEM_UPDATED',
      description: `Updated itinerary item "${itemData.title}"`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async deleteItineraryItem(id, dayId, itemId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $pull: { 'itinerary.$[elem].items': { _id: itemId } },
    }, {
      arrayFilters: [{ 'elem._id': dayId }],
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_ITEM_REMOVED',
      description: 'Removed item from day itinerary schedule',
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  /**
   * Expenses ledger management
   */
  async addExpense(id, expenseData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $push: { expenses: expenseData },
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'EXPENSE_ADDED',
      description: `Added expense entry: ${expenseData.label} (₹${expenseData.costPrice})`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async updateExpense(id, expenseId, expenseData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $set: {
        'expenses.$[elem]': {
          _id: expenseId,
          ...expenseData,
        },
      },
    }, {
      arrayFilters: [{ 'elem._id': expenseId }],
    });

    return this.enrichLead(updated);
  },

  async deleteExpense(id, expenseId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $pull: { expenses: { _id: expenseId } },
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'EXPENSE_REMOVED',
      description: 'Removed expense entry from costing ledger',
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  /**
   * Payments & pricing confirmations
   */
  async updatePaymentDetails(id, paymentData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      ...paymentData,
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'PAYMENT_UPDATED',
      description: `Updated advance deposit details (₹${paymentData.advanceAmount || 0} mode: ${paymentData.paymentMode || 'N/A'})`,
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  /**
   * Dashboard statistics query
   */
  async getDashboardStats() {
    const stats = await leadRepository.getStats();
    return stats;
  },
};
