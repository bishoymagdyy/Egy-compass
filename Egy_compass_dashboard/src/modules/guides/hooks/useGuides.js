import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { guidesService } from '../services/guides.service';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export const GUIDE_KEYS = {
  all: ['guides'],
  pendingList: (filters) => ['guides', 'pending', filters],
  approvedList: (filters) => ['guides', 'approved', filters],
  detail: (id) => ['guides', 'detail', id],
  bookings: (id, filters) => ['guides', 'bookings', id, filters],
};

/**
 * Hook to fetch paginated pending guide applications
 */
export function usePendingGuides(filters = {}) {
  return useQuery({
    queryKey: GUIDE_KEYS.pendingList(filters),
    queryFn: () => guidesService.getPendingGuides(filters),
    keepPreviousData: true,
  });
}

/**
 * Hook to fetch paginated approved guides
 */
export function useApprovedGuides(filters = {}) {
  return useQuery({
    queryKey: GUIDE_KEYS.approvedList(filters),
    queryFn: () => guidesService.getApprovedGuides(filters),
    keepPreviousData: true,
  });
}

/**
 * Hook to fetch single guide details
 */
export function useGuideDetails(profileId) {
  return useQuery({
    queryKey: GUIDE_KEYS.detail(profileId),
    queryFn: () => guidesService.getGuideById(profileId),
    enabled: !!profileId,
  });
}

/**
 * Hook to approve a guide application
 */
export function useApproveGuide() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: (profileId) => guidesService.approveGuide(profileId),
    onSuccess: () => {
      toast.success(t("notifications.approve_success") || "Guide approved successfully");
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.approve_failed") || "Failed to approve guide");
    },
  });
}

/**
 * Hook to reject a guide application
 */
export function useRejectGuide() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: ({ profileId, reason }) => guidesService.rejectGuide(profileId, reason),
    onSuccess: () => {
      toast.success(t("notifications.reject_success") || "Guide application rejected");
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.reject_failed") || "Failed to reject guide");
    },
  });
}

/**
 * Hook to assign landmarks to a guide
 */
export function useAssignLandmarks() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: ({ profileId, payload }) => guidesService.assignLandmarks(profileId, payload),
    onSuccess: (data, variables) => {
      toast.success(t("notifications.assign_success") || "Landmarks assigned successfully");
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.detail(variables.profileId) });
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.assign_failed") || "Failed to assign landmarks");
    },
  });
}

/**
 * Hook to remove landmarks from a guide
 */
export function useRemoveLandmarks() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: ({ profileId, payload }) => guidesService.removeLandmarks(profileId, payload),
    onSuccess: (data, variables) => {
      toast.success(t("notifications.remove_success") || "Landmarks removed successfully");
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.detail(variables.profileId) });
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.remove_failed") || "Failed to remove landmarks");
    },
  });
}

/**
 * Hook to fetch booking history for a specific guide
 */
export function useGuideBookings(profileId, filters = {}) {
  return useQuery({
    queryKey: GUIDE_KEYS.bookings(profileId, filters),
    queryFn: () => guidesService.getGuideBookings(profileId, filters),
    enabled: !!profileId,
    keepPreviousData: true,
  });
}

/**
 * Hook to fetch the currently logged-in Guide's profile
 */
export function useMyGuideProfile() {
  return useQuery({
    queryKey: ['guides', 'me'],
    queryFn: () => guidesService.getMe(),
  });
}

/**
 * Hook to update the currently logged-in Guide's schedule
 */
export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: (payload) => guidesService.updateSchedule(payload),
    onSuccess: () => {
      toast.success(t("notifications.update_success") || "Schedule updated successfully");
      queryClient.invalidateQueries({ queryKey: ['guides', 'me'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.update_failed") || "Failed to update schedule");
    },
  });
}

/**
 * Hook to update the currently logged-in Guide's profile (Bio/Translations)
 */
export function useUpdateMyGuideProfile() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: (payload) => guidesService.updateMyProfile(payload),
    onSuccess: () => {
      toast.success(t("notifications.update_success") || "Profile updated successfully");
      queryClient.invalidateQueries({ queryKey: ['guides', 'me'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.update_failed") || "Failed to update profile");
    },
  });
}

/**
 * Hook to update a Guide's profile as an Admin
 */
export function useAdminUpdateGuideProfile() {
  const queryClient = useQueryClient();
  const t = useTranslations("Guides");

  return useMutation({
    mutationFn: ({ profileId, payload }) => guidesService.updateAdminGuideProfile(profileId, payload),
    onSuccess: (data, variables) => {
      toast.success(t("notifications.update_success") || "Profile updated successfully");
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.detail(variables.profileId) });
      queryClient.invalidateQueries({ queryKey: GUIDE_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.update_failed") || "Failed to update profile");
    },
  });
}
