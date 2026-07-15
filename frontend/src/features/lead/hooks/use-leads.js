import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { leadApi } from '../api/lead.api';
import { getErrorMessage } from '@/config/api';

export const LEADS_QUERY_KEY = ['leads'];
export const LEAD_STATS_KEY = ['leads', 'stats'];

export function useLeads(params = {}) {
  return useQuery({
    queryKey: [...LEADS_QUERY_KEY, params],
    queryFn: async () => {
      const response = await leadApi.getAll(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export function useLeadStats(params = {}) {
  return useQuery({
    queryKey: [...LEAD_STATS_KEY, params],
    queryFn: async () => {
      const response = await leadApi.getStats(params);
      return response.data.data;
    },
  });
}

export const FINANCE_REPORTS_KEY = ['leads', 'finance-reports'];

export function useFinanceReports(params = {}) {
  return useQuery({
    queryKey: [...FINANCE_REPORTS_KEY, params],
    queryFn: async () => {
      const response = await leadApi.getFinanceReports(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export const COUPONS_QUERY_KEY = ['leads', 'coupons'];

export function useCoupons() {
  return useQuery({
    queryKey: COUPONS_QUERY_KEY,
    queryFn: async () => {
      const response = await leadApi.getCoupons();
      return response.data.data;
    },
  });
}

export function useLeadDetail(id) {
  return useQuery({
    queryKey: [...LEADS_QUERY_KEY, id],
    queryFn: async () => {
      const response = await leadApi.getById(id);
      return response.data.data.lead;
    },
    enabled: Boolean(id),
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => leadApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success(`Lead created: ${response.data.data.lead.name}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => leadApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Lead updated successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => leadApi.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success(`Lead status changed to "${variables.status}"`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => leadApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success('Lead deleted');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

/**
 * Itinerary day mutations
 */
export function useAddItineraryDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => leadApi.addDay(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Day added to itinerary');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateItineraryDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId, data }) => leadApi.updateDay(id, dayId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Day title updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteItineraryDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId }) => leadApi.deleteDay(id, dayId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Day removed from itinerary');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDuplicateItineraryDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId }) => leadApi.duplicateDay(id, dayId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Day duplicated successfully');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Itinerary items mutations
 */
export function useAddItineraryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId, data }) => leadApi.addItem(id, dayId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Itinerary item added');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateItineraryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId, itemId, data }) => leadApi.updateItem(id, dayId, itemId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Itinerary item updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteItineraryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dayId, itemId }) => leadApi.deleteItem(id, dayId, itemId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Itinerary item removed');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Costing expense entries
 */
export function useAddExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => leadApi.addExpense(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Expense entry added');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, expenseId, data }) => leadApi.updateExpense(id, expenseId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Expense entry updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, expenseId }) => leadApi.deleteExpense(id, expenseId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      toast.success('Expense entry removed');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Payment ledger update
 */
export function useUpdatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => leadApi.updatePayment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success('Payment ledger updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Transaction ledger mutations
 */
export function useAddTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => leadApi.addTransaction(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success('Transaction logged successfully');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, transactionId, data }) => leadApi.updateTransaction(id, transactionId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success('Transaction updated successfully');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, transactionId }) => leadApi.deleteTransaction(id, transactionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LEADS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_KEY });
      toast.success('Transaction removed successfully');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
