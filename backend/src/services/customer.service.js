import { customerRepository } from '../repositories/customer.repository.js';
import { ApiError } from '../utils/api-error.js';

export const customerService = {
  /**
   * Create a customer from lead data. Used during lead conversion.
   */
  async createFromLead({ name, email, phone, leadId }, userId) {
    const existing = await customerRepository.findByPhone(phone);
    if (existing) {
      // Link lead to existing customer
      await customerRepository.addLead(existing._id, leadId);
      return existing;
    }

    return customerRepository.create({
      name,
      email,
      phone,
      leads: [leadId],
      createdBy: userId,
    });
  },

  /**
   * Get all customers.
   */
  async getAllCustomers(queryParams) {
    const { page, limit, sort, ...filters } = queryParams;
    return customerRepository.findAll({ filters, page, limit, sort });
  },

  /**
   * Get a customer by ID.
   */
  async getCustomerById(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound('Customer not found');
    }
    return customer;
  },

  /**
   * Update customer info.
   */
  async updateCustomer(id, data, userId) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound('Customer not found');
    }

    const cleanData = { ...data };
    if (cleanData.email === '') delete cleanData.email;
    if (cleanData.address === '') delete cleanData.address;

    return customerRepository.updateById(id, cleanData);
  },

  /**
   * Add an internal note to customer profile.
   */
  async addCustomerNote(id, { text }, userId) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound('Customer not found');
    }

    return customerRepository.addNote(id, {
      text,
      createdBy: userId,
    });
  },
};
