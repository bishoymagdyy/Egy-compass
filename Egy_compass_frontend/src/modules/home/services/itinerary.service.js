import { api } from "@/src/lib/axios";

const formatTime24h = (timeStr) => {
  if (!timeStr || !timeStr.includes(" ")) return timeStr;
  const [time, period] = timeStr.split(" ");
  if (!time || !period) return timeStr;
  let [hours, minutes] = time.split(":");
  hours = parseInt(hours, 10);
  if (period.toUpperCase() === "PM" && hours < 12) hours += 12;
  if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, '0')}:${minutes}`;
};

export const itineraryService = {
  /**
   * Fetches admin-curated featured itineraries for the home page discovery feed.
   * Backend handles localization server-side via the x-locale header interceptor.
   */
  getFeatured: async () => {
    const response = await api.get("/itineraries/discover?isFeatured=true&limit=4");
    return response.data.data.results;
  },

  /**
   * Fetches all public itineraries with optional filters.
   */
  getPublic: async ({ page = 1, limit = 12, tags } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (tags) params.set("tags", tags);
    const response = await api.get(`/itineraries/discover?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get the current tourist's own itineraries (requires auth).
   * Backend: GET /itineraries/mine
   */
  getMyItineraries: async ({ page = 1, limit = 20, status } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.set("status", status);
    const response = await api.get(`/itineraries/mine?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Create a new draft itinerary with a single landmark item.
   * Backend: POST /itineraries
   */
  createItinerary: async ({ title, landmarkId, date, time = "09:00" }) => {
    const formattedTime = formatTime24h(time);
    const response = await api.post("/itineraries", {
      title,
      items: [
        {
          landmarkId,
          visitOrder: 1,
          date: new Date(date).toISOString(),
          time: formattedTime,
        },
      ],
    });
    return response.data.data;
  },

  /**
   * Add a landmark to an existing draft itinerary.
   * Backend: PATCH /itineraries/:id (update items array)
   */
  addToItinerary: async ({ itineraryId, currentItems, landmarkId, date, time = "09:00" }) => {
    const formattedTime = formatTime24h(time);
    const newItem = {
      landmarkId,
      visitOrder: currentItems.length + 1,
      date: new Date(date).toISOString(),
      time: formattedTime,
    };
    const items = [
      ...currentItems.map((item, idx) => ({
        landmarkId: item.landmarkId._id || item.landmarkId,
        visitOrder: idx + 1,
        date: new Date(item.date).toISOString(),
        time: formatTime24h(item.time || "09:00"),
        ...(item.guideId ? { guideId: item.guideId._id || item.guideId } : {}),
        durationMinutes: item.durationMinutes,
        specialRequests: item.specialRequests,
      })),
      newItem,
    ];
    const response = await api.patch(`/itineraries/${itineraryId}`, { items });
    return response.data.data;
  },
};

