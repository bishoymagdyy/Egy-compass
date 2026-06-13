import { useQuery } from '@tanstack/react-query';
import { 
  getPlatformOverview, 
  getRevenueOverTime, 
  getTopLandmarks, 
  getGuidePerformance,
  getUserGrowth
} from '../lib/api/analytics';

/**
 * Hook to fetch all dashboard overview data in parallel
 */
export function useOverviewData(period = 'daily', startDate, endDate) {
  const overviewQuery = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: getPlatformOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const revenueQuery = useQuery({
    queryKey: ['analytics', 'revenue', period, startDate, endDate],
    queryFn: () => getRevenueOverTime(period, startDate, endDate),
    staleTime: 5 * 60 * 1000,
  });

  const landmarksQuery = useQuery({
    queryKey: ['analytics', 'landmarks'],
    queryFn: () => getTopLandmarks(4),
    staleTime: 5 * 60 * 1000,
  });

  const guidesQuery = useQuery({
    queryKey: ['analytics', 'guides'],
    queryFn: getGuidePerformance,
    staleTime: 5 * 60 * 1000,
  });

  const userGrowthQuery = useQuery({
    queryKey: ['analytics', 'userGrowth', period, startDate, endDate],
    queryFn: () => getUserGrowth(period, startDate, endDate),
    staleTime: 5 * 60 * 1000,
  });

  const getData = (res) => {
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res)) return res;
    return res?.data ?? res;
  };

  return {
    stats: getData(overviewQuery.data),
    revenue: getData(revenueQuery.data),
    landmarks: getData(landmarksQuery.data),
    guides: getData(guidesQuery.data),
    userGrowth: getData(userGrowthQuery.data),
    isLoading: 
      overviewQuery.isLoading || 
      revenueQuery.isLoading || 
      landmarksQuery.isLoading || 
      guidesQuery.isLoading ||
      userGrowthQuery.isLoading,
    isFetching: 
      overviewQuery.isFetching || 
      revenueQuery.isFetching || 
      landmarksQuery.isFetching || 
      guidesQuery.isFetching ||
      userGrowthQuery.isFetching,
    isError: 
      overviewQuery.isError || 
      revenueQuery.isError || 
      landmarksQuery.isError || 
      guidesQuery.isError ||
      userGrowthQuery.isError,
    refetchAll: () => {
      overviewQuery.refetch();
      revenueQuery.refetch();
      landmarksQuery.refetch();
      guidesQuery.refetch();
      userGrowthQuery.refetch();
    }
  };
}
