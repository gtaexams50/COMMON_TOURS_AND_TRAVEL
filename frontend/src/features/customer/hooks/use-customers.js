import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { customerApi } from '../api/customer.api';
import { getErrorMessage } from '@/config/api';

export const CUSTOMERS_QUERY_KEY = ['customers'];

export function useCustomers(params = {}) {
  return useQuery({
    queryKey: [...CUSTOMERS_QUERY_KEY, params],
    queryFn: async () => {
      const response = await customerApi.getAll(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export function useCustomerDetail(id) {
  return useQuery({
    queryKey: [...CUSTOMERS_QUERY_KEY, id],
    queryFn: async () => {
      const response = await customerApi.getById(id);
      return response.data.data.customer;
    },
    enabled: Boolean(id),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => customerApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CUSTOMERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...CUSTOMERS_QUERY_KEY, variables.id] });
      toast.success('Customer profile updated');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useAddCustomerNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, text }) => customerApi.addNote(id, { text }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...CUSTOMERS_QUERY_KEY, variables.id] });
      toast.success('Note added to customer profile');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
