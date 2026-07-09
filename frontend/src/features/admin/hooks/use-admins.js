import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminApi } from '../api/admin.api';
import { getErrorMessage } from '@/config/api';

export const ADMINS_QUERY_KEY = ['admins'];

export function useAdmins() {
  return useQuery({
    queryKey: ADMINS_QUERY_KEY,
    queryFn: async () => {
      const response = await adminApi.list();
      return response.data.data.admins;
    },
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => adminApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ADMINS_QUERY_KEY });
      toast.success(`Admin created: ${response.data.data.admin.email}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useToggleAdminStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }) => adminApi.toggleStatus(id, isActive),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ADMINS_QUERY_KEY });
      toast.success(variables.isActive ? 'Admin activated' : 'Admin deactivated');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
