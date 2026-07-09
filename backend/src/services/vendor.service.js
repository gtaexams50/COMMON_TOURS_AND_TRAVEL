import { vendorRepository } from '../repositories/vendor.repository.js';
import { ApiError } from '../utils/api-error.js';

export const vendorService = {
  async createVendor(data) {
    return vendorRepository.create(data);
  },

  async getAllVendors(queryParams) {
    const { page, limit, sort, ...filters } = queryParams;
    return vendorRepository.findAll({ filters, page, limit, sort });
  },

  async getVendorById(id) {
    const vendor = await vendorRepository.findById(id);
    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }
    return vendor;
  },

  async updateVendor(id, data) {
    const vendor = await vendorRepository.findById(id);
    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }
    return vendorRepository.updateById(id, data);
  },

  async deleteVendor(id) {
    const vendor = await vendorRepository.findById(id);
    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }
    await vendorRepository.deleteById(id);
    return { deleted: true };
  },
};
