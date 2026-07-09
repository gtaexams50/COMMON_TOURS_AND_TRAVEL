import { customerService } from '../services/customer.service.js';
import { sendSuccess } from '../utils/api-response.js';

export const customerController = {
  async getAll(req, res) {
    const result = await customerService.getAllCustomers(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Customers fetched successfully',
      data: result,
    });
  },

  async getById(req, res) {
    const customer = await customerService.getCustomerById(req.params.id);
    return sendSuccess(res, {
      message: 'Customer fetched successfully',
      data: { customer },
    });
  },

  async update(req, res) {
    const customer = await customerService.updateCustomer(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Customer updated successfully',
      data: { customer },
    });
  },

  async addNote(req, res) {
    const customer = await customerService.addCustomerNote(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Note added successfully',
      data: { customer },
    });
  },
};
