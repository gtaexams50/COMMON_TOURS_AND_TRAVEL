import { authService } from '../services/auth.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { ROLES } from '../constants/roles.js';

export const authController = {
  async login(req, res) {
    const { email, password } = req.validatedBody;
    const { user, accessToken, refreshToken } = await authService.login({ email, password });

    authService.setAuthCookies(res, accessToken, refreshToken);

    return sendSuccess(res, {
      statusCode: HTTP_STATUS.OK,
      message: 'Login successful',
      data: {
        user,
        redirectTo: user.role === ROLES.DEVELOPER ? '/developer/dashboard' : '/dashboard',
      },
    });
  },

  async logout(req, res) {
    await authService.logout(req.user.id, res);
    return sendSuccess(res, { message: 'Logout successful' });
  },

  async refresh(req, res) {
    const refreshToken = req.cookies?.refreshToken;
    const { user } = await authService.refresh(refreshToken, res);
    return sendSuccess(res, {
      message: 'Token refreshed',
      data: { user },
    });
  },

  async getMe(req, res) {
    const user = await authService.getMe(req.user.id);
    return sendSuccess(res, {
      message: 'User fetched successfully',
      data: { user },
    });
  },
};
