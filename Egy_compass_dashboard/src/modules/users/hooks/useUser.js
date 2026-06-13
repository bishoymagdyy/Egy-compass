import { useQuery } from "@tanstack/react-query";
import { usersService } from "../services/usersService";

/**
 * Hook to fetch detailed user info with paginated activity logs
 * @param {string} userId - ID of the user to fetch
 * @param {object} options - Pagination options for activity ledger (page, limit)
 */
export function useUser(userId, options = {}) {
  return useQuery({
    queryKey: ["user", userId, options],
    queryFn: () => usersService.getUserById(userId, options),
    enabled: !!userId,
    keepPreviousData: true,
  });
}
