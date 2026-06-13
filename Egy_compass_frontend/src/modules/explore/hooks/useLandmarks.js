import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { exploreLandmarkService } from "../services/landmark.service";

/**
 * Hook for the paginated browse page.
 * Keeps previous data to prevent grid flash on filter/page change.
 */
export const useExploreLandmarks = (filters) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["explore_landmarks", filters, locale],
    queryFn: () => exploreLandmarkService.getAll(filters),
    placeholderData: (prev) => prev, // smooth pagination - keep old data visible
    staleTime: 1000 * 60 * 3,
  });
};

/**
 * Hook for the landmark detail page.
 */
export const useLandmarkDetail = (slug) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["landmark_detail", slug, locale],
    queryFn: () => exploreLandmarkService.getBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Hook for AI-driven similar landmarks on the detail page.
 */
export const useSimilarLandmarks = (id, limit = 3) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["similar_landmarks", id, limit, locale],
    queryFn: () => exploreLandmarkService.getSimilar(id, limit),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });
};

/**
 * Hook for reviews on the detail page.
 */
export const useLandmarkReviews = (targetId, { page = 1, limit = 5, sort = "newest" } = {}) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["landmark_reviews", targetId, page, sort, locale],
    queryFn: () => exploreLandmarkService.getReviews(targetId, { page, limit, sort }),
    enabled: !!targetId,
    staleTime: 1000 * 60 * 2,
  });
};

/**
 * Hook to get nearby landmarks using browser Geolocation API.
 * Manual trigger implementation with radius support.
 */
export const useNearbyLandmarks = (defaultRadius = 50) => {
  const [coords, setCoords] = useState(null);
  const [radius, setRadius] = useState(defaultRadius);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [isNearMeActive, setIsNearMeActive] = useState(false);

  const requestLocation = () => {
    setGeoLoading(true);
    setPermissionDenied(false);
    setIsNearMeActive(true);

    if (!navigator.geolocation) {
      setGeoLoading(false);
      setPermissionDenied(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoLoading(false);
      },
      () => {
        setPermissionDenied(true);
        setGeoLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const clearNearMe = () => {
    setIsNearMeActive(false);
    setCoords(null);
  };

  const locale = useLocale();
  const query = useQuery({
    queryKey: ["nearby_landmarks", coords?.lat, coords?.lng, radius, locale],
    queryFn: () => exploreLandmarkService.getNearby(coords.lat, coords.lng, radius),
    enabled: !!coords && isNearMeActive,
    staleTime: 1000 * 60 * 5,
  });

  return {
    ...query,
    isLoading: geoLoading || (!!coords && isNearMeActive && query.isLoading),
    permissionDenied,
    coords,
    radius,
    setRadius,
    requestLocation,
    isNearMeActive,
    clearNearMe,
  };
};


export const useLandmarkGuides = (landmarkId, { page = 1, date } = {}) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["landmark_guides", landmarkId, page, date ?? 'all', locale],
    queryFn: () => exploreLandmarkService.getGuides(landmarkId, { page, date }),
    enabled: !!landmarkId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useLandmarkAvailability = (landmarkId, from, to) => {
  const locale = useLocale();
  return useQuery({
    queryKey: ["landmark_availability", landmarkId, from, to, locale],
    queryFn: () => exploreLandmarkService.getAvailability(landmarkId, from, to),
    enabled: !!landmarkId && !!from && !!to,
    staleTime: 1000 * 60 * 2,
  });
};
