import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import * as touristService from '../services/tourist.service';

export const useMyProfile = (options = {}) => {
  return useQuery({
    queryKey: ['tourist', 'profile'],
    queryFn: touristService.getTouristProfile,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    ...options
  });
};

export const useUpdatePreferences = () => {
  const queryClient = useQueryClient();
  const t = useTranslations('TouristProfile');

  return useMutation({
    mutationFn: touristService.updateTravelPreferences,
    onSuccess: () => {
      queryClient.invalidateQueries(['tourist', 'profile']);
      toast.success(t('preferences_updated', { defaultValue: 'Preferences updated successfully.' }));
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || t('error_updating', { defaultValue: 'Failed to update preferences.' }));
    },
  });
};

export const useMyBookings = (options = {}) => {
  return useQuery({
    queryKey: ['tourist', 'bookings', options.page, options.limit],
    queryFn: () => touristService.getMyBookings(options),
    staleTime: 5 * 60 * 1000,
  });
};

export const useMyItineraries = (options = {}) => {
  return useQuery({
    queryKey: ['tourist', 'itineraries', options.page, options.limit],
    queryFn: () => touristService.getMyItineraries(options),
    staleTime: 5 * 60 * 1000,
  });
};

export const useBookingDetails = (id) => {
  return useQuery({
    queryKey: ['tourist', 'booking', id],
    queryFn: () => touristService.getBookingDetails(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  const t = useTranslations('TouristProfile');

  return useMutation({
    mutationFn: touristService.cancelBooking,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['tourist', 'booking', variables.id]);
      queryClient.invalidateQueries(['tourist', 'bookings']);
      toast.success(t('booking_cancelled_success', { defaultValue: 'Booking cancelled successfully.' }));
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || t('booking_cancelled_error', { defaultValue: 'Failed to cancel booking.' }));
    },
  });
};
