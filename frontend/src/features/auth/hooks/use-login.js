import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authApi } from '../api/auth.api';
import { AUTH_QUERY_KEY } from './use-auth';
import { getErrorMessage } from '@/config/api';
import { useQueryClient } from '@tanstack/react-query';

export function useLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => authApi.login(data),
    onSuccess: (response) => {
      const { user, redirectTo } = response.data.data;
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      toast.success('Welcome back!');
      navigate(redirectTo || (user.role === 'DEVELOPER' ? '/developer/dashboard' : '/dashboard'));
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
