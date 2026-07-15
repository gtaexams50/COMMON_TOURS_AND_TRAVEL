import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '../api/employee.api';
import { toast } from 'sonner';

const EMPLOYEES_KEY = ['employees'];

export function useEmployees() {
  return useQuery({
    queryKey: EMPLOYEES_KEY,
    queryFn: async () => {
      const res = await employeeApi.list();
      return res.data.data.employees;
    },
  });
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => employeeApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee account created successfully');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create employee');
    },
  });
}

export function useToggleEmployeeStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }) => employeeApi.toggleStatus(id, isActive),
    onSuccess: (_, { isActive }) => {
      qc.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success(isActive ? 'Employee activated' : 'Employee deactivated');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update employee status');
    },
  });
}

export function useUpdateEmployeePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, password }) => employeeApi.updatePassword(id, password),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Password updated successfully');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update password');
    },
  });
}
