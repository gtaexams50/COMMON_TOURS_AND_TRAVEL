import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { vendorApi } from '../api/vendor.api';
import { getErrorMessage } from '@/config/api';

export const VENDORS_QUERY_KEY = ['vendors'];

export function useVendors(params = {}) {
  return useQuery({
    queryKey: [...VENDORS_QUERY_KEY, params],
    queryFn: async () => {
      const response = await vendorApi.getAll(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export function useVendorDetail(id) {
  return useQuery({
    queryKey: [...VENDORS_QUERY_KEY, id],
    queryFn: async () => {
      const response = await vendorApi.getById(id);
      return response.data.data.vendor;
    },
    enabled: Boolean(id),
  });
}

export function useCreateVendor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => vendorApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: VENDORS_QUERY_KEY });
      toast.success(`Vendor added: ${response.data.data.vendor.name}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateVendor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => vendorApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: VENDORS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...VENDORS_QUERY_KEY, variables.id] });
      toast.success('Vendor details updated successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteVendor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => vendorApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VENDORS_QUERY_KEY });
      toast.success('Vendor deleted');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
