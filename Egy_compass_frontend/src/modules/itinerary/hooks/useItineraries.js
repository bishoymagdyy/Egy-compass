import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { itineraryService } from "../services/itinerary.service";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

// ============================================================================
// QUERIES
// ============================================================================

export function useDiscoverItineraries(filters) {
  return useQuery({
    queryKey: ["itineraries", "discover", filters],
    queryFn: () => itineraryService.discoverPublic(filters),
    keepPreviousData: true,
  });
}

export function useMyItineraries(filters) {
  return useQuery({
    queryKey: ["itineraries", "mine", filters],
    queryFn: () => itineraryService.getMyItineraries(filters),
    keepPreviousData: true,
  });
}

export function useItineraryDetail(idOrSlug) {
  return useQuery({
    queryKey: ["itinerary", idOrSlug],
    queryFn: () => itineraryService.getById(idOrSlug),
    enabled: !!idOrSlug,
  });
}

// ============================================================================
// MUTATIONS
// ============================================================================

export function useCreateItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Create");

  return useMutation({
    mutationFn: itineraryService.create,
    onSuccess: (data) => {
      toast.success(t("success", { defaultValue: "Itinerary draft created!" }));
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to create itinerary.");
    },
  });
}

export function useUpdateItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Create");

  return useMutation({
    mutationFn: ({ id, data }) => itineraryService.update(id, data),
    onSuccess: (data) => {
      toast.success(t("success_update", { defaultValue: "Itinerary updated!" }));
      queryClient.invalidateQueries(["itinerary"]);
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      let msg = error?.response?.data?.message || "Failed to update itinerary.";
      // Make Zod array errors human-readable (e.g. items.0.time -> Stop 1 time)
      msg = msg.replace(/items\.(\d+)\.([a-zA-Z]+)/g, (match, index, field) => {
        const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
        return `Stop ${parseInt(index, 10) + 1} ${fieldName}`;
      });
      toast.error(msg);
    },
  });
}

export function useDeleteItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Detail");

  return useMutation({
    mutationFn: itineraryService.deleteById,
    onSuccess: () => {
      toast.success(t("delete_success", { defaultValue: "Itinerary deleted." }));
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete itinerary.");
    },
  });
}

export function useBookItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Detail");

  return useMutation({
    mutationFn: ({ id, data }) => itineraryService.book(id, data),
    onSuccess: (data) => {
      toast.success(t("book_success", { defaultValue: "Package booked! Redirecting to payment..." }));
      queryClient.invalidateQueries(["itinerary"]);
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to book itinerary.");
    },
  });
}

export function useCancelItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Detail");

  return useMutation({
    mutationFn: itineraryService.cancel,
    onSuccess: (data) => {
      toast.success(t("cancel_success", { defaultValue: "Package cancelled successfully." }));
      queryClient.invalidateQueries(["itinerary"]);
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to cancel itinerary.");
    },
  });
}

export function useTogglePublic({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Detail");

  return useMutation({
    mutationFn: itineraryService.togglePublic,
    onSuccess: (data) => {
      toast.success(t("toggle_success", { defaultValue: "Visibility updated." }));
      queryClient.invalidateQueries(["itinerary"]);
      queryClient.invalidateQueries(["itineraries"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to toggle visibility.");
    },
  });
}

export function useCloneItinerary({ onSuccess } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations("Itineraries.Detail");

  return useMutation({
    mutationFn: itineraryService.clone,
    onSuccess: (data) => {
      toast.success(t("clone_success", { defaultValue: "Itinerary cloned to your drafts!" }));
      queryClient.invalidateQueries(["itineraries", "mine"]);
      if (onSuccess) onSuccess(data);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to clone itinerary.");
    },
  });
}
