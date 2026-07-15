import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { tripApi } from '../api/trip.api';
import { getErrorMessage } from '@/config/api';

export const TRIPS_QUERY_KEY = ['trips'];

export function useTrips(params = {}) {
  return useQuery({
    queryKey: [...TRIPS_QUERY_KEY, params],
    queryFn: async () => {
      const response = await tripApi.getAll(params);
      return response.data.data;
    },
    keepPreviousData: true,
  });
}

export function useTripStats(params = {}) {
  return useQuery({
    queryKey: ['trip-stats', params],
    queryFn: async () => {
      const response = await tripApi.getStats(params);
      return response.data.data.stats;
    },
  });
}

export function useTripDetail(id) {
  return useQuery({
    queryKey: [...TRIPS_QUERY_KEY, id],
    queryFn: async () => {
      const response = await tripApi.getById(id);
      return response.data.data.trip;
    },
    enabled: Boolean(id),
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => tripApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEY });
      toast.success(`Trip planned: ${response.data.data.trip.name}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => tripApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success('Trip itinerary or route updated');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateTripStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => tripApi.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success(`Trip status updated to ${variables.status}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateTripHotels() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, hotels }) => tripApi.updateHotels(id, hotels),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success('Hotel bookings saved successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateTripCab() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, cab }) => tripApi.updateCab(id, cab),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success('Cab driver assignment saved successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useAddTripPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payment }) => tripApi.addPayment(id, payment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success(`Recorded manual payment of ₹${variables.payment.amount}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useAddTripNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, text }) => tripApi.addNote(id, text),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...TRIPS_QUERY_KEY, variables.id] });
      toast.success('Note added to trip logs');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
