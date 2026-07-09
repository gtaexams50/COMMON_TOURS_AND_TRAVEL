import bcrypt from 'bcryptjs';
import { ROLES } from '../constants/roles.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/api-error.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getCookieOptions,
  ACCESS_COOKIE_MAX_AGE,
  REFRESH_COOKIE_MAX_AGE,
} from '../utils/jwt.js';

const hashRefreshToken = async (token) => bcrypt.hash(token, 12);

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, getCookieOptions(ACCESS_COOKIE_MAX_AGE));
  res.cookie('refreshToken', refreshToken, getCookieOptions(REFRESH_COOKIE_MAX_AGE));
};

const clearAuthCookies = (res) => {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });
};

export const authService = {
  async login({ email, password }) {
    const user = await userRepository.findByEmail(email, true);

    if (!user || !user.isActive) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const payload = { userId: user._id.toString(), role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const refreshTokenHash = await hashRefreshToken(refreshToken);

    await userRepository.updateById(user._id, {
      refreshTokenHash,
      lastLoginAt: new Date(),
    });

    return {
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    };
  },

  async logout(userId, res) {
    await userRepository.updateById(userId, { refreshTokenHash: null });
    clearAuthCookies(res);
  },

  async refresh(refreshToken, res) {
    if (!refreshToken) {
      throw ApiError.unauthorized('Refresh token required');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      clearAuthCookies(res);
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const user = await userRepository.findById(decoded.userId, true);
    if (!user || !user.isActive || !user.refreshTokenHash) {
      clearAuthCookies(res);
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!isValid) {
      clearAuthCookies(res);
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const payload = { userId: user._id.toString(), role: user.role };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);
    const refreshTokenHash = await hashRefreshToken(newRefreshToken);

    await userRepository.updateById(user._id, { refreshTokenHash });

    setAuthCookies(res, newAccessToken, newRefreshToken);

    return { user: user.toSafeObject() };
  },

  async getMe(userId) {
    const user = await userRepository.findById(userId);
    if (!user || !user.isActive) {
      throw ApiError.unauthorized('User not found');
    }
    return user.toSafeObject();
  },

  setAuthCookies,
  clearAuthCookies,
};
