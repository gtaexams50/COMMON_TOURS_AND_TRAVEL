import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { packageApi } from '../api/package.api';
import { getErrorMessage } from '@/config/api';

export const PACKAGES_QUERY_KEY = ['packages'];

export function usePackages(params = {}) {
  return useQuery({
    queryKey: [...PACKAGES_QUERY_KEY, params],
    queryFn: async () => {
      const response = await packageApi.getAll(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export function usePackageDetail(id) {
  return useQuery({
    queryKey: [...PACKAGES_QUERY_KEY, id],
    queryFn: async () => {
      const response = await packageApi.getById(id);
      return response.data.data.package;
    },
    enabled: Boolean(id),
  });
}

export function useCreatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => packageApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: PACKAGES_QUERY_KEY });
      toast.success(`Package created: ${response.data.data.package.name}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => packageApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PACKAGES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...PACKAGES_QUERY_KEY, variables.id] });
      toast.success('Package template updated');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDuplicatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => packageApi.duplicate(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: PACKAGES_QUERY_KEY });
      toast.success(`Duplicated successfully as DRAFT: ${response.data.data.package.name}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useArchivePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => packageApi.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PACKAGES_QUERY_KEY });
      toast.success('Package archived successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeletePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => packageApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PACKAGES_QUERY_KEY });
      toast.success('Package deleted successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('image', file);
      const response = await packageApi.uploadImage(formData);
      return response.data.data.url;
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
