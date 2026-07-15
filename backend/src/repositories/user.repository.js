import { User } from '../models/user.model.js';

export const userRepository = {
  findByEmail(email, includePassword = false) {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+password +refreshTokenHash');
    }
    return query;
  },

  findById(id, includeRefreshToken = false) {
    const query = User.findById(id);
    if (includeRefreshToken) {
      query.select('+refreshTokenHash');
    }
    return query;
  },

  findByIdWithPassword(id) {
    return User.findById(id).select('+password +refreshTokenHash');
  },

  create(data) {
    return User.create(data);
  },

  updateById(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true });
  },

  findDeveloper() {
    return User.findOne({ role: 'DEVELOPER' });
  },

  findAdmins() {
    return User.find({ role: 'ADMIN' }).sort({ createdAt: -1 });
  },

  findEmployeesByOwner(ownerId) {
    return User.find({ role: 'EMPLOYEE', createdBy: ownerId }).sort({ createdAt: -1 });
  },

  countByRole(role) {
    return User.countDocuments({ role });
  },
};
