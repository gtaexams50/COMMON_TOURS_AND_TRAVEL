import { leadRepository } from '../repositories/lead.repository.js';
import { Lead, LEAD_STATUSES } from '../models/lead.model.js';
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

    let clientDirectPaid = 0;
    const advanceAmount = Number(plainLead.advanceAmount) || 0;
    let totalPaidByClient = advanceAmount;
    let companyPaidToVendors = 0;

    if (plainLead.transactions && plainLead.transactions.length > 0) {
      plainLead.transactions.forEach((tx) => {
        if (tx.type === 'CLIENT_DIRECT_VENDOR') {
          clientDirectPaid += Number(tx.amount) || 0;
        }
        if (tx.type === 'CLIENT_PAYMENT' || tx.type === 'CLIENT_DIRECT_VENDOR') {
          totalPaidByClient += Number(tx.amount) || 0;
        }
        if (tx.type === 'COMPANY_VENDOR') {
          companyPaidToVendors += Number(tx.amount) || 0;
        }
      });
    } else {
      // Legacy fallback
      if (plainLead.itinerary) {
        plainLead.itinerary.forEach((day) => {
          if (day.items) {
            day.items.forEach((item) => {
              const details = item.componentDetails || {};
              if (details.paidBy === 'Client') {
                clientDirectPaid += (Number(details.advanceAmount) || 0) + (Number(details.paidAmount) || 0);
              } else if (details.paidBy === 'Company' || !details.paidBy) {
                companyPaidToVendors += (Number(details.advanceAmount) || 0) + (Number(details.paidAmount) || 0);
              }
            });
          }
        });
      }
      totalPaidByClient += clientDirectPaid;
    }

    const remainingAmount = packagePrice - totalPaidByClient;
    const totalPaidToVendors = companyPaidToVendors + clientDirectPaid;
    const remainingVendorBalance = Math.max(0, totalExpenses - totalPaidToVendors);

    return {
      ...plainLead,
      id: plainLead._id?.toString(),
      totalExpenses,
      profit,
      profitPercentage,
      clientDirectPaid,
      totalPaidByClient,
      remainingAmount,
      companyPaidToVendors,
      totalPaidToVendors,
      remainingVendorBalance,
    };
  },

  async createLead(data, userId) {
    if (data.appliedCoupon) {
      const couponOwner = await Lead.findOne({ couponNo: data.appliedCoupon.trim() });
      if (!couponOwner) {
        throw ApiError.badRequest('Invalid coupon code.');
      }
      if (couponOwner.couponExpiry && new Date() > couponOwner.couponExpiry) {
        throw ApiError.badRequest('Coupon has expired.');
      }

      // Successfully applied coupon! Delete coupon from owner so it can't be used again
      couponOwner.couponNo = undefined;
      couponOwner.couponExpiry = undefined;
      await couponOwner.save();
    }

    const leadData = {
      ...data,
      createdBy: userId,
      status: LEAD_STATUSES.PENDING,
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

    if (data.appliedCoupon && data.appliedCoupon !== lead.appliedCoupon) {
      const couponOwner = await Lead.findOne({ couponNo: data.appliedCoupon.trim() });
      if (!couponOwner) {
        throw ApiError.badRequest('Invalid coupon code.');
      }
      if (couponOwner.couponExpiry && new Date() > couponOwner.couponExpiry) {
        throw ApiError.badRequest('Coupon has expired.');
      }

      // Successfully applied coupon! Delete coupon from owner so it can't be used again
      couponOwner.couponNo = undefined;
      couponOwner.couponExpiry = undefined;
      await couponOwner.save();
    }

    // Set updated data fields directly and call save to trigger hooks
    Object.assign(lead, data);
    const updated = await lead.save();

    await leadRepository.addTimelineEntry(id, {
      action: 'LEAD_UPDATED',
      description: 'Lead metadata updated',
      performedBy: userId,
    });

    return this.enrichLead(updated);
  },

  async getAllActiveCoupons() {
    const leads = await Lead.find({
      couponNo: { $exists: true, $ne: null }
    }, 'name email destination couponNo couponExpiry')
    .sort('-createdAt')
    .lean();

    const now = new Date();
    return leads
      .filter(l => !l.couponExpiry || new Date(l.couponExpiry) > now)
      .map(l => ({
        id: l._id.toString(),
        customerName: l.name,
        customerEmail: l.email,
        destination: l.destination,
        couponNo: l.couponNo,
        couponExpiry: l.couponExpiry
      }));
  },

  async updateStatus(id, { status }, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) {
      throw ApiError.notFound('Lead not found');
    }

    const oldStatus = lead.status;
    lead.status = status;
    const updated = await lead.save();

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

    const logs = [];
    if (['HOTEL', 'CAB', 'ACTIVITY'].includes(itemData.type)) {
      const details = itemData.componentDetails || {};
      const cost = Number(details.actualCost) || 0;
      const adv = Number(details.advanceAmount) || 0;
      const paid = Number(details.paidAmount) || 0;
      const payer = details.paidBy || 'Company';
      const payerText = payer === 'Client' ? 'Customer directly' : 'Company';
      logs.push({
        action: 'CREATED',
        description: `Component created. Total cost: ₹${cost}, Advance: ₹${adv}, Paid: ₹${paid}, Payer: ${payerText}`,
        amount: cost,
      });
    }

    const newItem = {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      ...itemData,
      componentDetails: {
        ...itemData.componentDetails,
        billingLogs: logs
      }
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

    let oldItem = null;
    if (lead.itinerary) {
      for (const day of lead.itinerary) {
        const found = day.items?.find(it => it._id.toString() === itemId.toString());
        if (found) {
          oldItem = found;
          break;
        }
      }
    }

    const oldLogs = oldItem?.componentDetails?.billingLogs || [];
    const newLogs = [...oldLogs];

    if (oldItem && ['HOTEL', 'CAB', 'ACTIVITY'].includes(itemData.type)) {
      const oldDetails = oldItem.componentDetails || {};
      const newDetails = itemData.componentDetails || {};

      const oldCost = Number(oldDetails.actualCost) || 0;
      const newCost = Number(newDetails.actualCost) || 0;
      
      const oldAdv = Number(oldDetails.advanceAmount) || 0;
      const newAdv = Number(newDetails.advanceAmount) || 0;

      const oldPaid = Number(oldDetails.paidAmount) || 0;
      const newPaid = Number(newDetails.paidAmount) || 0;

      const oldPayer = oldDetails.paidBy || 'Company';
      const newPayer = newDetails.paidBy || 'Company';

      if (oldCost !== newCost) {
        newLogs.push({
          action: 'COST_UPDATED',
          description: `Total Cost updated from ₹${oldCost} to ₹${newCost}`,
          amount: newCost,
        });
      }

      if (oldAdv !== newAdv) {
        newLogs.push({
          action: 'ADVANCE_UPDATED',
          description: `advance payment of ₹${newAdv} paid by ${newPayer === 'Client' ? 'Customer directly' : 'Company'}`,
          amount: newAdv,
        });
      }

      const oldPayments = oldDetails.payments || [];
      const newPayments = newDetails.payments || [];

      if (oldPayments.length > 0 || newPayments.length > 0) {
        if (oldPayments.length !== newPayments.length) {
          if (newPayments.length > oldPayments.length) {
            const added = newPayments.filter(p => !p._id || !oldPayments.some(op => op._id?.toString() === p._id?.toString()));
            for (const item of added) {
              newLogs.push({
                action: 'PAYMENT_UPDATED',
                description: `payment ${item.amount} paid by ${item.paidBy === 'Client' ? 'Customer directly' : 'Company'}`,
                amount: item.amount,
              });
            }
          } else {
            const removed = oldPayments.filter(op => !newPayments.some(p => p._id && p._id?.toString() === op._id?.toString()));
            for (const item of removed) {
              newLogs.push({
                action: 'PAYMENT_REMOVED',
                description: `Removed payment of ₹${item.amount} by ${item.paidBy === 'Client' ? 'Customer directly' : 'Company'}`,
                amount: item.amount,
              });
            }
          }
        } else {
          for (const newP of newPayments) {
            if (newP._id) {
              const oldP = oldPayments.find(op => op._id?.toString() === newP._id?.toString());
              if (oldP && (oldP.amount !== newP.amount || oldP.paidBy !== newP.paidBy)) {
                newLogs.push({
                  action: 'PAYMENT_UPDATED',
                  description: `Corrected payment entry from ₹${oldP.amount} by ${oldP.paidBy === 'Client' ? 'Customer' : 'Company'} to ₹${newP.amount} by ${newP.paidBy === 'Client' ? 'Customer directly' : 'Company'}`,
                  amount: newP.amount,
                });
              }
            }
          }
        }
      } else if (oldPaid !== newPaid) {
        newLogs.push({
          action: 'PAYMENT_UPDATED',
          description: `payment ${newPaid} paid by ${newPayer === 'Client' ? 'Customer directly' : 'Company'}`,
          amount: newPaid,
        });
      }

      if (oldPayer !== newPayer) {
        newLogs.push({
          action: 'PAYER_UPDATED',
          description: `Payer updated from ${oldPayer === 'Client' ? 'Customer' : 'Company'} to ${newPayer === 'Client' ? 'Customer directly' : 'Company'}`,
        });
      }
    }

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
          componentDetails: {
            ...itemData.componentDetails,
            billingLogs: newLogs,
          },
        },
      },
    }, {
      arrayFilters: [
        { 'dayElem._id': dayId },
        { 'itemElem._id': itemId },
      ],
    });

    // Sync transactions for this lead
    const refreshed = await leadRepository.findById(id);
    if (refreshed) {
      const newTxs = this.syncItineraryTransactions(refreshed);
      await leadRepository.updateById(id, {
        $set: { transactions: newTxs }
      });
    }

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_ITEM_UPDATED',
      description: `Updated itinerary item "${itemData.title}"`,
      performedBy: userId,
    });

    const finalRefreshed = await leadRepository.findById(id);
    return this.enrichLead(finalRefreshed);
  },

  async deleteItineraryItem(id, dayId, itemId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const updated = await leadRepository.updateById(id, {
      $pull: { 'itinerary.$[elem].items': { _id: itemId } },
    }, {
      arrayFilters: [{ 'elem._id': dayId }],
    });

    // Sync transactions for this lead
    const refreshed = await leadRepository.findById(id);
    if (refreshed) {
      const newTxs = this.syncItineraryTransactions(refreshed);
      await leadRepository.updateById(id, {
        $set: { transactions: newTxs }
      });
    }

    await leadRepository.addTimelineEntry(id, {
      action: 'ITINERARY_ITEM_REMOVED',
      description: 'Removed item from day itinerary schedule',
      performedBy: userId,
    });

    const finalRefreshed = await leadRepository.findById(id);
    return this.enrichLead(finalRefreshed);
  },

  syncItineraryTransactions(lead) {
    const componentPayments = [];
    (lead.itinerary || []).forEach(day => {
      (day.items || []).forEach(item => {
        if (['HOTEL', 'CAB', 'ACTIVITY'].includes(item.type) && item.componentDetails && item.componentDetails.payments) {
          item.componentDetails.payments.forEach(pay => {
            const titlePrefix = item.type === 'CAB' ? 'Car' : item.type === 'HOTEL' ? 'Hotel' : 'Activity';
            componentPayments.push({
              paymentId: pay._id ? pay._id.toString() : null,
              type: pay.paidBy === 'Client' ? 'CLIENT_DIRECT_VENDOR' : 'COMPANY_VENDOR',
              amount: Number(pay.amount) || 0,
              paymentDate: pay.paymentDate || pay.createdAt || new Date(),
              paymentMode: pay.paymentMode || 'Direct',
              transactionReference: pay.transactionReference || '',
              componentId: item._id.toString(),
              componentTitle: `${titlePrefix} payment done`,
              notes: pay.notes || '',
            });
          });
        }
      });
    });

    // Keep CLIENT_PAYMENT (direct to company) or transactions that don't belong to any component payment
    const manualTransactions = (lead.transactions || []).filter(tx => {
      return tx.type === 'CLIENT_PAYMENT' && !tx.paymentId;
    });

    const newTransactions = [...manualTransactions];
    componentPayments.forEach(cp => {
      newTransactions.push({
        type: cp.type,
        amount: cp.amount,
        paymentDate: cp.paymentDate,
        paymentMode: cp.paymentMode,
        transactionReference: cp.transactionReference,
        componentId: cp.componentId,
        componentTitle: cp.componentTitle,
        notes: cp.notes,
        paymentId: cp.paymentId,
      });
    });

    return newTransactions;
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
   * Transaction management
   */
  async addTransaction(id, transactionData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const newTx = {
      ...transactionData,
      createdBy: userId,
    };

    const updated = await leadRepository.updateById(id, {
      $push: { transactions: newTx },
    });

    const friendlyType =
      transactionData.type === 'CLIENT_PAYMENT' ? 'Client Payment' :
      transactionData.type === 'CLIENT_DIRECT_VENDOR' ? 'Client Direct Payment to Vendor' :
      'Company Payment to Vendor';

    const details = transactionData.componentTitle ? ` for ${transactionData.componentTitle}` : '';

    await leadRepository.addTimelineEntry(id, {
      action: 'TRANSACTION_ADDED',
      description: `Added transaction: ${friendlyType} of ₹${transactionData.amount}${details}`,
      performedBy: userId,
    });

    if (transactionData.componentId) {
      await this.syncComponentPaymentFromTransactions(id, transactionData.componentId);
    }

    const refreshed = await leadRepository.findById(id);
    return this.enrichLead(refreshed);
  },

  async updateTransaction(id, transactionId, transactionData, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const setFields = {};
    if (transactionData.type !== undefined) setFields['transactions.$[elem].type'] = transactionData.type;
    if (transactionData.amount !== undefined) setFields['transactions.$[elem].amount'] = Number(transactionData.amount);
    if (transactionData.paymentDate !== undefined) setFields['transactions.$[elem].paymentDate'] = transactionData.paymentDate;
    if (transactionData.paymentMode !== undefined) setFields['transactions.$[elem].paymentMode'] = transactionData.paymentMode;
    if (transactionData.transactionReference !== undefined) setFields['transactions.$[elem].transactionReference'] = transactionData.transactionReference;
    if (transactionData.componentId !== undefined) setFields['transactions.$[elem].componentId'] = transactionData.componentId;
    if (transactionData.componentTitle !== undefined) setFields['transactions.$[elem].componentTitle'] = transactionData.componentTitle;
    if (transactionData.notes !== undefined) setFields['transactions.$[elem].notes'] = transactionData.notes;

    const updated = await leadRepository.updateById(id, {
      $set: setFields,
    }, {
      arrayFilters: [{ 'elem._id': transactionId }],
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'TRANSACTION_UPDATED',
      description: `Updated transaction entry of amount ₹${transactionData.amount}`,
      performedBy: userId,
    });

    const oldTx = lead.transactions.find(tx => tx._id.toString() === transactionId);
    if (oldTx && oldTx.componentId) {
      await this.syncComponentPaymentFromTransactions(id, oldTx.componentId);
    }
    if (transactionData.componentId && transactionData.componentId !== oldTx?.componentId) {
      await this.syncComponentPaymentFromTransactions(id, transactionData.componentId);
    }

    const refreshed = await leadRepository.findById(id);
    return this.enrichLead(refreshed);
  },

  async deleteTransaction(id, transactionId, userId) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw ApiError.notFound('Lead not found');

    const txToDelete = lead.transactions.find(tx => tx._id.toString() === transactionId);
    const amount = txToDelete ? txToDelete.amount : 0;

    const updated = await leadRepository.updateById(id, {
      $pull: { transactions: { _id: transactionId } },
    });

    await leadRepository.addTimelineEntry(id, {
      action: 'TRANSACTION_REMOVED',
      description: `Removed transaction entry of amount ₹${amount}`,
      performedBy: userId,
    });

    if (txToDelete && txToDelete.componentId) {
      await this.syncComponentPaymentFromTransactions(id, txToDelete.componentId);
    }

    const refreshed = await leadRepository.findById(id);
    return this.enrichLead(refreshed);
  },

  async syncComponentPaymentFromTransactions(leadId, componentId) {
    const lead = await leadRepository.findById(leadId);
    if (!lead || !lead.itinerary) return;

    let targetItem = null;
    let targetDayId = null;
    for (const day of lead.itinerary) {
      const item = day.items?.find(it => it._id.toString() === componentId || it.id === componentId);
      if (item) {
        targetItem = item;
        targetDayId = day._id;
        break;
      }
    }

    if (!targetItem) return;

    const txs = lead.transactions?.filter(tx => tx.componentId === componentId || tx.componentId === targetItem._id.toString()) || [];
    
    let companyPaid = 0;
    let clientPaid = 0;

    txs.forEach(tx => {
      if (tx.type === 'COMPANY_VENDOR') {
        companyPaid += Number(tx.amount) || 0;
      } else if (tx.type === 'CLIENT_DIRECT_VENDOR') {
        clientPaid += Number(tx.amount) || 0;
      }
    });

    const costPrice = Number(targetItem.componentDetails?.actualCost) || Number(targetItem.componentDetails?.vendorCost) || 0;
    const paidAmount = companyPaid + clientPaid;
    const remainingAmount = Math.max(0, costPrice - paidAmount);
    
    const currentStatus = targetItem.componentDetails?.bookingStatus || 'Pending';
    let newStatus = currentStatus;
    if (currentStatus !== 'Cancelled') {
      if (costPrice > 0) {
        if (paidAmount >= costPrice) {
          newStatus = 'Confirmed';
        } else if (paidAmount > 0) {
          newStatus = 'Booked';
        } else {
          newStatus = 'Pending';
        }
      } else {
        newStatus = 'Pending';
      }
    }

    await leadRepository.updateById(leadId, {
      $set: {
        'itinerary.$[dayElem].items.$[itemElem].componentDetails.paidAmount': paidAmount,
        'itinerary.$[dayElem].items.$[itemElem].componentDetails.remainingAmount': remainingAmount,
        'itinerary.$[dayElem].items.$[itemElem].componentDetails.paidBy': clientPaid > 0 ? 'Client' : 'Company',
        'itinerary.$[dayElem].items.$[itemElem].componentDetails.bookingStatus': newStatus,
      }
    }, {
      arrayFilters: [
        { 'dayElem._id': targetDayId },
        { 'itemElem._id': targetItem._id },
      ]
    });
  },

  /**
   * Dashboard statistics query
   */
  async getDashboardStats({ from, to } = {}) {
    const stats = await leadRepository.getDashboardStats({ from, to });
    return stats;
  },

  /**
   * Finance reports — aggregated financial data for confirmed/ongoing leads.
   */
  async getFinanceReports({ fromDate, toDate } = {}) {
    return leadRepository.getFinanceReports({ fromDate, toDate });
  },

  async deleteLead(id) {
    const lead = await leadRepository.deleteById(id);
    if (!lead) {
      throw ApiError.notFound('Enquiry/Lead not found');
    }
    return lead;
  },
};
