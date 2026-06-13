import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { guideService } from "../services/guide.service";
import { toast } from "sonner";

export const useApplyGuide = () => {
  return useMutation({
    mutationFn: (data) => guideService.apply(data),
  });
};

export const useGuideProfile = (options = {}) => {
  return useQuery({
    queryKey: ["guide_profile"],
    queryFn: guideService.getMyProfile,
    retry: false,
    ...options,
  });
};

export const usePublicGuides = (filters = {}) => {
  return useQuery({
    queryKey: ["guides", "public", filters],
    queryFn: () => guideService.listPublicGuides(filters),
    keepPreviousData: true,
  });
};

export const useUpdateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => guideService.updateSchedule(data),
    onSuccess: () => {
      toast.success("Schedule updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["guide_profile"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update schedule.");
    },
  });
};

export const useGuideBySlug = (slug, options = {}) => {
  return useQuery({
    queryKey: ["guide_profile", "slug", slug],
    queryFn: () => guideService.getGuideBySlug(slug),
    enabled: !!slug,
    retry: false,
    ...options,
  });
};
