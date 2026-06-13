import { useQuery } from "@tanstack/react-query";
import { guideService } from "../services/guide.service";

/**
 * Hook to fetch top-rated approved guides for the home page spotlight.
 */
export const useTopGuides = () => {
  return useQuery({
    queryKey: ["top_guides"],
    queryFn: () => guideService.getTopGuides(),
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};
