import { userService } from '../services/user.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';

export const employeeController = {
  async listEmployees(req, res) {
    const employees = await userService.listEmployees(req.user.id);
    return sendSuccess(res, {
      message: 'Employees fetched successfully',
      data: { employees },
    });
  },

  async createEmployee(req, res) {
    const employee = await userService.createEmployee({
      ...req.validatedBody,
      ownerId: req.user.id,
    });
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Employee account created successfully',
      data: { employee },
    });
  },

  async toggleEmployeeStatus(req, res) {
    const { isActive } = req.validatedBody;
    const employee = await userService.setEmployeeActive(req.params.id, isActive, req.user.id);
    return sendSuccess(res, {
      message: isActive ? 'Employee account activated' : 'Employee account deactivated',
      data: { employee },
    });
  },

  async updateEmployeePassword(req, res) {
    const employee = await userService.updateEmployeePassword(
      req.params.id,
      req.validatedBody.password,
      req.user.id
    );
    return sendSuccess(res, {
      message: 'Employee password updated successfully',
      data: { employee },
    });
  },
};
