import { vendorService } from '../services/vendor.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';

export const vendorController = {
  async getAll(req, res) {
    const result = await vendorService.getAllVendors(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Vendors fetched successfully',
      data: result,
    });
  },

  async getById(req, res) {
    const vendor = await vendorService.getVendorById(req.params.id);
    return sendSuccess(res, {
      message: 'Vendor fetched successfully',
      data: { vendor },
    });
  },

  async create(req, res) {
    const vendor = await vendorService.createVendor(req.validatedBody);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Vendor added successfully',
      data: { vendor },
    });
  },

  async update(req, res) {
    const vendor = await vendorService.updateVendor(req.params.id, req.validatedBody);
    return sendSuccess(res, {
      message: 'Vendor updated successfully',
      data: { vendor },
    });
  },

  async remove(req, res) {
    await vendorService.deleteVendor(req.params.id);
    return sendSuccess(res, {
      message: 'Vendor deleted successfully',
    });
  },
};
