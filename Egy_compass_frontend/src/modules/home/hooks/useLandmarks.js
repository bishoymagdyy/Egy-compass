import { useQuery } from "@tanstack/react-query";
import { landmarkService } from "../services/landmark.service";

/**
 * Hook to fetch landmarks by era/tag.
 * @param {string} tag - The tag to filter by (e.g. 'ancient', 'islamic', 'modern').
 */
export const useLandmarks = (tag) => {
  return useQuery({
    queryKey: ["landmarks", tag],
    queryFn: () => landmarkService.getByTag(tag),
    enabled: !!tag, // Only run if a tag is provided
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};

/**
 * Hook to fetch top rated landmarks
 */
export const useTopLandmarks = () => {
  return useQuery({
    queryKey: ["top_landmarks"],
    queryFn: () => landmarkService.getTopDestinations(),
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};
