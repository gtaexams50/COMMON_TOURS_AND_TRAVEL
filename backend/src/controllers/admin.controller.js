import { userService } from '../services/user.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';

export const adminController = {
  async listAdmins(req, res) {
    const admins = await userService.listAdmins();
    return sendSuccess(res, {
      message: 'Admins fetched successfully',
      data: { admins },
    });
  },

  async createAdmin(req, res) {
    const admin = await userService.createAdmin(req.validatedBody);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Admin account created successfully',
      data: { admin },
    });
  },

  async toggleAdminStatus(req, res) {
    const { isActive } = req.validatedBody;
    const admin = await userService.setAdminActive(req.params.id, isActive);
    return sendSuccess(res, {
      message: isActive ? 'Admin account activated' : 'Admin account deactivated',
      data: { admin },
    });
  },
};
