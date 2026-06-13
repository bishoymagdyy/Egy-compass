import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { landmarksService } from '../services/landmarks.service';
import { toast } from 'sonner';

// Helper to extract error message
const getErrorMessage = (error, fallback) => {
  const serverMsg = error?.response?.data?.message;
  const validationErrors = error?.response?.data?.errors;
  
  if (validationErrors) {
    // Format: "Name is required, City is required"
    return Object.values(validationErrors).flat().join(', ');
  }
  
  return serverMsg || fallback || 'An error occurred';
};

/**
 * Query Key Factory for Landmarks
 */
export const landmarkKeys = {
  all: ['landmarks'],
  lists: () => [...landmarkKeys.all, 'list'],
  list: (filters) => [...landmarkKeys.lists(), filters],
  details: () => [...landmarkKeys.all, 'detail'],
  detail: (id) => [...landmarkKeys.details(), id],
  guides: (id, params = {}) => [...landmarkKeys.all, 'guides', id, params],
  availability: (id, range) => [...landmarkKeys.all, 'availability', id, range],
  similar: (id, limit = 3) => [...landmarkKeys.all, 'similar', id, limit],
  nearby: (params) => [...landmarkKeys.all, 'nearby', params],
  assignableGuides: (params = {}) => [...landmarkKeys.all, 'assignable-guides', params],
};

/**
 * Hook for fetching landmarks list
 */
export function useLandmarks(filters = {}) {
  return useQuery({
    queryKey: landmarkKeys.list(filters),
    queryFn: () => landmarksService.getLandmarks(filters),
    staleTime: 60 * 1000, // 1 minute
    keepPreviousData: true,
  });
}

/**
 * Hook for fetching a single landmark
 */
export function useLandmark(id) {
  return useQuery({
    queryKey: landmarkKeys.detail(id),
    queryFn: () => landmarksService.getLandmarkById(id),
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useLandmarkGuides(id, params = {}) {
  return useQuery({
    queryKey: landmarkKeys.guides(id, params),
    queryFn: () => landmarksService.getGuides(id, params),
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

export function useLandmarkAvailability(id, from, to) {
  return useQuery({
    queryKey: landmarkKeys.availability(id, { from, to }),
    queryFn: () => landmarksService.getAvailability(id, from, to),
    enabled: !!id && !!from && !!to,
    staleTime: 60 * 1000,
  });
}

export function useSimilarLandmarks(id, limit = 4) {
  return useQuery({
    queryKey: landmarkKeys.similar(id, limit),
    queryFn: () => landmarksService.getSimilar(id, limit),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAssignableGuides(params = { page: 1, limit: 50 }) {
  return useQuery({
    queryKey: landmarkKeys.assignableGuides(params),
    queryFn: () => landmarksService.getAssignableGuides(params),
    staleTime: 60 * 1000,
  });
}

export function useAssignLandmarkToGuide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ profileId, landmarkId }) => landmarksService.assignLandmarkToGuide(profileId, landmarkId),
    onSuccess: (_, { landmarkId }) => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.guides(landmarkId) });
      toast.success('Guide assigned to landmark');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to assign guide');
    },
  });
}

export function useRemoveLandmarkFromGuide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ profileId, landmarkId }) => landmarksService.removeLandmarkFromGuide(profileId, landmarkId),
    onSuccess: (_, { landmarkId }) => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.guides(landmarkId) });
      toast.success('Guide removed from landmark');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to remove guide');
    },
  });
}

/**
 * Mutation: Create Landmark
 * Returns { mutate, mutateAsync, isPending, isSuccess, isError, reset }
 */
export function useCreateLandmark(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => landmarksService.createLandmark(payload),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.lists() });
      toast.success('Landmark created successfully');
      options?.onSuccess?.(...args);
    },
    onError: (...args) => {
      toast.error(getErrorMessage(args[0], 'Failed to create landmark'));
      options?.onError?.(...args);
    },
  });
}

/**
 * Mutation: Update Landmark
 */
export function useUpdateLandmark(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => landmarksService.updateLandmark(id, payload),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.lists() });
      queryClient.invalidateQueries({ queryKey: landmarkKeys.detail(args[0]?.id) });
      toast.success('Landmark updated successfully');
      options?.onSuccess?.(...args);
    },
    onError: (...args) => {
      toast.error(getErrorMessage(args[0], 'Failed to update landmark'));
      options?.onError?.(...args);
    },
  });
}

/**
 * Mutation: Toggle Active Status (Optimistic)
 */
export function useToggleLandmarkStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => landmarksService.toggleActive(id),
    onMutate: async (id) => {
      // Cancel refetches
      await queryClient.cancelQueries({ queryKey: landmarkKeys.lists() });

      // Snapshot previous value
      const previousLandmarks = queryClient.getQueryData(landmarkKeys.lists());

      // Optimistically update
      queryClient.setQueriesData({ queryKey: landmarkKeys.lists() }, (old) => {
        if (!old) return old;
        return {
          ...old,
          results: (old.results || []).map((item) =>
            item._id === id ? { ...item, isActive: !item.isActive } : item
          )
        };
      });

      return { previousLandmarks };
    },
    onError: (err, id, context) => {
      queryClient.setQueriesData({ queryKey: landmarkKeys.lists() }, context.previousLandmarks);
      toast.error('Failed to toggle landmark status');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.lists() });
    },
  });
}

/**
 * Mutation: Delete/Archive Landmark
 */
export function useDeleteLandmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => landmarksService.deleteLandmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.lists() });
      toast.success('Landmark archived successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Failed to archive landmark'));
    },
  });
}

/**
 * Mutation: Restore Landmark
 */
export function useRestoreLandmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => landmarksService.restoreLandmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: landmarkKeys.lists() });
      toast.success('Landmark restored successfully');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Failed to restore landmark'));
    },
  });
}
