import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsService } from '../services/bookings.service';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export const BOOKING_KEYS = {
  all: ['bookings'],
  list: (filters) => ['bookings', 'list', filters],
  detail: (id) => ['bookings', 'detail', id],
};

/**
 * Hook to fetch paginated bookings list
 */
export function useBookings(filters = {}) {
  return useQuery({
    queryKey: BOOKING_KEYS.list(filters),
    queryFn: () => bookingsService.getBookings(filters),
    keepPreviousData: true,
  });
}

/**
 * Hook to fetch a single booking's dossier
 */
export function useBookingDetails(id) {
  return useQuery({
    queryKey: BOOKING_KEYS.detail(id),
    queryFn: () => bookingsService.getBookingById(id),
    enabled: !!id,
  });
}

/**
 * Hook to update a booking's status
 */
export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  const t = useTranslations("Bookings"); // We will create this namespace

  return useMutation({
    mutationFn: ({ id, status, cancelReason }) =>
      bookingsService.updateStatus(id, status, cancelReason),
    onSuccess: (updatedBooking, variables) => {
      toast.success(t("notifications.status_updated"));

      // Invalidate both the specific detail and the lists
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.update_failed"));
    },
  });
}

/**
 * Hook to assign a guide to a booking
 */
export function useAssignGuide() {
  const queryClient = useQueryClient();
  const t = useTranslations("Bookings");

  return useMutation({
    mutationFn: ({ id, guideId }) => bookingsService.assignGuide(id, guideId),
    onSuccess: (updatedBooking, variables) => {
      toast.success(t("notifications.guide_assigned"));
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.assignment_failed"));
    },
  });
}

/**
 * Hook to cancel a booking with a reason
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();
  const t = useTranslations("Bookings");

  return useMutation({
    mutationFn: ({ id, cancelReason }) => bookingsService.cancelBooking(id, cancelReason),
    onSuccess: (updatedBooking, variables) => {
      toast.success(t("notifications.booking_cancelled", { defaultValue: "Booking cancelled successfully" }));
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: BOOKING_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.cancel_failed", { defaultValue: "Failed to cancel booking" }));
    },
  });
}
