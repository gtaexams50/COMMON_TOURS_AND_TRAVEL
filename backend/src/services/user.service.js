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
};
