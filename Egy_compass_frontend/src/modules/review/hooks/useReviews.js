import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { reviewService } from "../services/review.service";

export const useCreateReview = ({ onSuccess } = {}) => {
  const t = useTranslations("Explore.Reviews");

  return useMutation({
    mutationFn: reviewService.create,
    onSuccess: (data) => {
      toast.success(t("review_success", { defaultValue: "Your review has been submitted!" }));
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      // The backend returns specific 403 or 400 errors. We map them to user-friendly messages if possible.
      const status = error?.response?.status;
      if (status === 403) {
        toast.error(t("review_ineligible_error", { defaultValue: "Complete a tour first to leave a review." }));
      } else if (status === 400) {
        toast.error(t("review_duplicate_error", { defaultValue: "You've already left a review." }));
      } else {
        toast.error(error?.response?.data?.message || "Failed to submit review.");
      }
    },
  });
};

export const useDeleteReview = ({ onSuccess } = {}) => {
  const t = useTranslations("Explore.Reviews");

  return useMutation({
    mutationFn: reviewService.deleteById,
    onSuccess: (data) => {
      toast.success(t("delete_success", { defaultValue: "Your review has been removed." }));
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(t("delete_error", { defaultValue: "Failed to delete review." }));
    },
  });
};

export const useFlagReview = ({ onSuccess } = {}) => {
  const t = useTranslations("Explore.Reviews");

  return useMutation({
    mutationFn: ({ reviewId, reason }) => reviewService.flag(reviewId, reason),
    onSuccess: (data) => {
      toast.success(t("flag_success", { defaultValue: "Review reported for moderation." }));
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      // The rate limiter returns a 429 status code with a message in error.response.data
      const message = error?.response?.data?.message || error?.response?.data || t("flag_error", { defaultValue: "Failed to report review." });
      toast.error(typeof message === 'string' ? message : t("flag_error", { defaultValue: "Failed to report review." }));
    },
  });
};
