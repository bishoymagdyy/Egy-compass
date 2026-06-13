import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { itinerariesService } from "../services/itineraries.service";

const getErrorMessage = (error, fallback) => {
  const serverMsg = error?.response?.data?.message;
  const validationErrors = error?.response?.data?.errors;

  if (validationErrors) {
    return Object.values(validationErrors).flat().join(", ");
  }

  return serverMsg || fallback || "An error occurred";
};

export const ITINERARY_KEYS = {
  all: ["itineraries"],
  lists: () => [...ITINERARY_KEYS.all, "list"],
  list: (filters) => [...ITINERARY_KEYS.lists(), filters],
  details: () => [...ITINERARY_KEYS.all, "detail"],
  detail: (id) => [...ITINERARY_KEYS.details(), id],
};

export function useAdminItineraries(filters = {}) {
  return useQuery({
    queryKey: ITINERARY_KEYS.list(filters),
    queryFn: () => itinerariesService.listAdminItineraries(filters),
    keepPreviousData: true,
    staleTime: 60 * 1000,
  });
}

export function useAdminItinerary(id) {
  return useQuery({
    queryKey: ITINERARY_KEYS.detail(id),
    queryFn: () => itinerariesService.getAdminItineraryById(id),
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useCreateItinerary(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => itinerariesService.createFeaturedItinerary(payload),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.lists() });
      toast.success("Itinerary created successfully");
      options?.onSuccess?.(...args);
    },
    onError: (...args) => {
      toast.error(getErrorMessage(args[0], "Failed to create itinerary"));
      options?.onError?.(...args);
    },
  });
}

export function useUpdateItinerary(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      itinerariesService.updateFeaturedItinerary(id, payload),
    onSuccess: (updated, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.lists() });
      if (updated?._id) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(updated._id),
        });
      }
      if (updated?.slug) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(updated.slug),
        });
      }
      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(variables.id),
        });
      }
      toast.success("Itinerary updated successfully");
      options?.onSuccess?.(updated, variables, context);
    },
    onError: (error, variables, context) => {
      toast.error(getErrorMessage(error, "Failed to update itinerary"));
      options?.onError?.(error, variables, context);
    },
  });
}

export function useDeleteItinerary(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => itinerariesService.deleteFeaturedItinerary(id),
    onSuccess: (data, id, context) => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.detail(id) });
      toast.success("Itinerary deleted successfully");
      options?.onSuccess?.(data, id, context);
    },
    onError: (error, id, context) => {
      toast.error(getErrorMessage(error, "Failed to delete itinerary"));
      options?.onError?.(error, id, context);
    },
  });
}

export function useToggleItineraryFeatured(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => itinerariesService.toggleFeaturedItinerary(id),
    onSuccess: (updated, id, context) => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.lists() });
      if (updated?._id) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(updated._id),
        });
      }
      if (updated?.slug) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(updated.slug),
        });
      }
      if (id) {
        queryClient.invalidateQueries({
          queryKey: ITINERARY_KEYS.detail(id),
        });
      }
      toast.success("Featured status updated");
      options?.onSuccess?.(updated, id, context);
    },
    onError: (error, id, context) => {
      toast.error(getErrorMessage(error, "Failed to update featured status"));
      options?.onError?.(error, id, context);
    },
  });
}
