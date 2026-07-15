import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';

export const AUTH_QUERY_KEY = ['auth', 'me'];

export function useAuth() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await authApi.getMe();
        return response.data.data.user;
      } catch (error) {
        if (error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
    }
  };

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isAuthenticated: Boolean(query.data),
    isDeveloper: query.data?.role === 'DEVELOPER',
    isAdmin: query.data?.role === 'ADMIN',
    isEmployee: query.data?.role === 'EMPLOYEE',
    refetch: query.refetch,
    logout,
    error: query.error,
  };
}
