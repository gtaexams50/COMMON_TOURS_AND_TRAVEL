import { ROLES } from '../constants/roles.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/api-error.js';

export const userService = {
  async createAdmin({ name, email, password }) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }

    const user = await userRepository.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: ROLES.ADMIN,
    });

    return user.toSafeObject();
  },

  async listAdmins() {
    const admins = await userRepository.findAdmins();
    return admins.map((admin) => admin.toSafeObject());
  },

  async setAdminActive(adminId, isActive) {
    const user = await userRepository.findById(adminId);
    if (!user || user.role !== ROLES.ADMIN) {
      throw ApiError.notFound('Admin account not found');
    }

    const updated = await userRepository.updateById(adminId, { isActive });
    return updated.toSafeObject();
  },

  async createEmployee({ name, email, password, ownerId }) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }

    const user = await userRepository.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: ROLES.EMPLOYEE,
      createdBy: ownerId,
    });

    return user.toSafeObject();
  },

  async listEmployees(ownerId) {
    const employees = await userRepository.findEmployeesByOwner(ownerId);
    return employees.map((emp) => emp.toSafeObject());
  },

  async setEmployeeActive(employeeId, isActive, ownerId) {
    const user = await userRepository.findById(employeeId);
    if (!user || user.role !== ROLES.EMPLOYEE || user.createdBy?.toString() !== ownerId.toString()) {
      throw ApiError.notFound('Employee account not found');
    }
    const updated = await userRepository.updateById(employeeId, { isActive });
    return updated.toSafeObject();
  },

  async updateEmployeePassword(employeeId, password, ownerId) {
    const user = await userRepository.findById(employeeId);
    if (!user || user.role !== ROLES.EMPLOYEE || user.createdBy?.toString() !== ownerId.toString()) {
      throw ApiError.notFound('Employee account not found');
    }
    // Load with password to trigger pre-save hook
    const fullUser = await userRepository.findByIdWithPassword(employeeId);
    fullUser.password = password;
    await fullUser.save();
    return fullUser.toSafeObject();
  },
};
