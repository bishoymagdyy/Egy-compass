import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "../services/usersService";

export const useUsers = (params) => {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => usersService.getUsers(params),
    keepPreviousData: true,
  });
};

export const useSuspendUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userId) => usersService.toggleSuspension(userId),
    onSuccess: () => {
      // Invalidate all user queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });
};
