import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import reviewsService from '../services/reviews.service';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export const REVIEW_KEYS = {
  all: ['reviews'],
  target: (id, filters) => ['reviews', 'target', id, filters],
  admin: (filters) => ['reviews', 'admin', filters],
};

/**
 * Hook to fetch paginated reviews for a specific guide or landmark.
 */
export function useTargetReviews(targetId, filters = {}) {
  return useQuery({
    queryKey: REVIEW_KEYS.target(targetId, filters),
    queryFn: () => reviewsService.getTargetReviews(targetId, filters),
    enabled: !!targetId,
    keepPreviousData: true,
  });
}

/**
 * Hook for Admin to fetch all reviews with moderation filters.
 */
export function useAdminReviews(filters = {}) {
  return useQuery({
    queryKey: REVIEW_KEYS.admin(filters),
    queryFn: () => reviewsService.getAdminReviews(filters),
    keepPreviousData: true,
  });
}

/**
 * Hook to delete a review (Admin).
 */
export function useDeleteReview() {
  const queryClient = useQueryClient();
  const t = useTranslations("Reviews");

  return useMutation({
    mutationFn: (reviewId) => reviewsService.deleteReview(reviewId),
    onSuccess: () => {
      toast.success(t("notifications.deleted") || "Review deleted successfully");
      queryClient.invalidateQueries({ queryKey: REVIEW_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.delete_failed") || "Failed to delete review");
    },
  });
}

/**
 * Hook to approve or unflag a review (Admin).
 */
export function useApproveReview() {
  const queryClient = useQueryClient();
  const t = useTranslations("Reviews");

  return useMutation({
    mutationFn: (reviewId) => reviewsService.approveReview(reviewId),
    onSuccess: () => {
      toast.success(t("notifications.approved") || "Review approved successfully");
      queryClient.invalidateQueries({ queryKey: REVIEW_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.approve_failed") || "Failed to approve review");
    },
  });
}

/**
 * Hook to flag a review for moderation.
 */
export function useFlagReview() {
  const queryClient = useQueryClient();
  const t = useTranslations("Reviews");

  return useMutation({
    mutationFn: ({ reviewId, reason }) => reviewsService.flagReview(reviewId, reason),
    onSuccess: () => {
      toast.success(t("notifications.flagged") || "Review flagged for moderation");
      queryClient.invalidateQueries({ queryKey: REVIEW_KEYS.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || t("notifications.flag_failed") || "Failed to flag review");
    },
  });
}
