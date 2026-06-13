import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationsService } from "../services/notifications.service";

// Query key factory
export const notificationKeys = {
  all: ["notifications"],
  lists: () => ["notifications", "list"],
  list: (filters) => ["notifications", "list", filters],
};

/**
 * Hook for fetching notifications
 */
export function useNotifications(filters = {}) {
  return useQuery({
    queryKey: notificationKeys.list(filters),
    queryFn: () => notificationsService.getNotifications(filters),
    staleTime: 30 * 1000,
    refetchInterval: 60000,
  });
}

/**
 * Hook for fetching notifications (without auto-refetch for dropdown)
 */
export function useNotificationsDropdown() {
  return useQuery({
    queryKey: notificationKeys.list({ limit: 5 }),
    queryFn: () => notificationsService.getNotifications({ limit: 5 }),
    staleTime: 30000,
  });
}

/**
 * Hook to mark a single notification as read
 */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
    onError: (error) => {
      toast.error("Failed to mark notification as read");
    },
  });
}

/**
 * Hook to mark all notifications as read
 */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
      toast.success("All notifications marked as read");
    },
    onError: (error) => {
      toast.error("Failed to mark all notifications as read");
    },
  });
}