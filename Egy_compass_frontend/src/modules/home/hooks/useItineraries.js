import { useQuery } from "@tanstack/react-query";
import { itineraryService } from "../services/itinerary.service";

/**
 * Hook to fetch admin-curated featured itineraries for the home page.
 */
export const useFeaturedItineraries = () => {
  return useQuery({
    queryKey: ["featured_itineraries"],
    queryFn: () => itineraryService.getFeatured(),
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};

/**
 * Hook to fetch all public itineraries with optional filtering.
 */
export const usePublicItineraries = (filters = {}) => {
  return useQuery({
    queryKey: ["public_itineraries", filters],
    queryFn: () => itineraryService.getPublic(filters),
    staleTime: 1000 * 60 * 5,
  });
};
