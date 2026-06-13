"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/src/i18n/navigation";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useAuthStore } from "@/src/stores/authStore";
import { toast } from "sonner";

// Hooks
import {
  useItineraryDetail,
  useCloneItinerary,
  useBookItinerary,
  useCancelItinerary,
  useTogglePublic,
  useDeleteItinerary,
  useUpdateItinerary
} from "../../hooks/useItineraries";

// Presentation Components
import ItineraryDetailHero from "./ItineraryDetailHero";
import ItineraryStopsList from "./ItineraryStopsList";
import ItinerarySummaryCard from "./ItinerarySummaryCard";

// Modals
import EditItineraryModal from "../manage/EditItineraryModal";
import SmartStartModal from "./SmartStartModal";
import { autoScheduleItinerary } from "@/src/utils/autoScheduler";

export default function ItineraryDetailClient({ idOrSlug }) {
  const t = useTranslations("Itineraries.Detail");
  const router = useRouter();

  // Global Auth State
  const { user, isAuthenticated } = useAuthStore();
  const userId = user?.userId || user?._id || user?.id;

  // Data Query
  const { data: itinerary, isLoading, isError } = useItineraryDetail(idOrSlug);

  // Mutations
  const { mutateAsync: cloneAsync, isLoading: isCloning } = useCloneItinerary();
  const { mutate: book, isLoading: isBooking } = useBookItinerary();
  const { mutate: cancel, isLoading: isCancelling } = useCancelItinerary();
  const { mutate: togglePublic, isLoading: isToggling } = useTogglePublic();
  const { mutate: deleteItinerary, isLoading: isDeleting } = useDeleteItinerary({
    onSuccess: () => router.push("/profile?tab=itineraries")
  });
  const { mutateAsync: updateItineraryAsync, mutate: updateItinerarySync } = useUpdateItinerary();

  // State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSmartStartOpen, setIsSmartStartOpen] = useState(false);
  const [isSmartStarting, setIsSmartStarting] = useState(false);

  // --- Handlers ---
  const handleSmartStartOpen = () => {
    setIsSmartStartOpen(true);
  };

  const handleSmartStartConfirm = async ({ startDate, startTime }) => {
    setIsSmartStarting(true);
    try {
      const newItinerary = await cloneAsync(itinerary._id);

      if (!newItinerary || !newItinerary._id) {
        throw new Error("Failed to retrieve cloned itinerary data");
      }

      const scheduledItems = autoScheduleItinerary(newItinerary.items, startDate, startTime);
      const payloadItems = formatItemsForBackend(scheduledItems);

      await updateItineraryAsync({
        id: newItinerary._id,
        data: { items: payloadItems }
      });

      setIsSmartStartOpen(false);
      router.push(`/checkout/itinerary/${newItinerary._id}`);
    } catch (err) {
      console.error("Smart Start Error:", err);
      toast.error(t("error_smart_start", { defaultValue: "Failed to generate schedule." }));
    } finally {
      setIsSmartStarting(false);
    }
  };

  const handleDirectClone = async () => {
    try {
      await cloneAsync(itinerary._id);
      router.push("/profile?tab=itineraries");
    } catch (err) {
      console.error("Clone Error:", err);
    }
  };

  const formatItemsForBackend = (items) => {
    return items.map(item => {
      const sanitized = {
        landmarkId: typeof item.landmarkId === 'object' && item.landmarkId ? item.landmarkId._id : item.landmarkId,
        visitOrder: item.visitOrder,
      };

      if (item.date) {
        sanitized.date = item.date.includes('T') ? item.date : new Date(item.date).toISOString();
      }

      if (item.time) {
        let parsedTime = item.time;
        if (parsedTime.includes('AM') || parsedTime.includes('PM')) {
          let [timePart, modifier] = parsedTime.split(' ');
          let [hours, minutes] = timePart.split(':');
          if (hours === '12') {
            hours = modifier.toUpperCase() === 'AM' ? '00' : '12';
          } else if (modifier.toUpperCase() === 'PM') {
            hours = String(parseInt(hours, 10) + 12);
          }
          parsedTime = `${hours.padStart(2, '0')}:${minutes}`;
        }
        sanitized.time = parsedTime;
      }

      if (item.specialRequests) sanitized.specialRequests = item.specialRequests;

      const guideId = typeof item.guideId === 'object' && item.guideId ? item.guideId._id : item.guideId;
      if (guideId) sanitized.guideId = guideId;

      return sanitized;
    });
  };

  const saveInstantUpdate = (newItems) => {
    const payload = formatItemsForBackend(newItems);
    updateItinerarySync({ id: itinerary._id, data: { items: payload } });
  };

  const handleUpdateItem = (index, updates) => {
    const newItems = [...itinerary.items];
    newItems[index] = { ...newItems[index], ...updates };
    saveInstantUpdate(newItems);
  };

  const handleMoveItem = (index, direction) => {
    const newItems = [...itinerary.items];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    newItems.forEach((item, idx) => item.visitOrder = idx + 1);
    saveInstantUpdate(newItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = itinerary.items.filter((_, idx) => idx !== index);
    newItems.forEach((item, idx) => item.visitOrder = idx + 1);
    saveInstantUpdate(newItems);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <HomeNavbar />
        <main className="flex-1 animate-pulse">
          <Skeleton className="h-[400px] w-full" />
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-[200px] w-full rounded-3xl" />
              <Skeleton className="h-[200px] w-full rounded-3xl" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-[300px] w-full rounded-3xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error / Not Found State
  if (isError || !itinerary) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <HomeNavbar />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-3xl font-bold text-on-surface mb-4">Itinerary Not Found</h1>
          <p className="text-on-surface-variant mb-8">This itinerary may have been deleted or is private.</p>
          <button
            onClick={() => router.push("/itineraries")}
            className="px-6 py-3 bg-primary text-on-primary rounded-xl font-bold"
          >
            Back to Discover
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const creatorId = itinerary?.createdBy?._id || itinerary?.createdBy;
  const isOwner = Boolean(userId && creatorId && String(creatorId) === String(userId));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <HomeNavbar />

      <main className="flex-1">
        {/* Full Width Hero */}
        <ItineraryDetailHero
          itinerary={itinerary}
          isOwner={isOwner}
          onClone={handleDirectClone}
          onTogglePublic={() => togglePublic(itinerary._id)}
          onDelete={() => deleteItinerary(itinerary._id)}
          onEdit={() => setIsEditModalOpen(true)}
          isCloning={isCloning}
          isToggling={isToggling}
          isDeleting={isDeleting}
        />

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-6 lg:px-10 xl:px-12 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Left Column: Stops List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-serif italic text-on-surface font-bold">
                {t("stops", { defaultValue: "Stops" })} ({itinerary.items?.length || 0})
              </h2>
            </div>

            <ItineraryStopsList
              items={itinerary.items}
              isOwnerDraft={isOwner && itinerary.status === "Draft"}
              onUpdateItem={handleUpdateItem}
              onMoveItem={handleMoveItem}
              onRemoveItem={handleRemoveItem}
            />
          </div>

          {/* Right Column: Sticky Summary */}
          <div className="lg:col-span-1 relative">
            <ItinerarySummaryCard
              itinerary={itinerary}
              isAuthenticated={isAuthenticated}
              isOwner={isOwner}
              onBook={() => router.push(`/checkout/itinerary/${itinerary._id}`)}
              onSmartStart={handleSmartStartOpen}
              onCancel={() => cancel(itinerary._id)}
              onClone={handleDirectClone}
              onEdit={() => setIsEditModalOpen(true)}
              onTogglePublic={() => togglePublic(itinerary._id)}
              onDelete={() => deleteItinerary(itinerary._id)}
              isBooking={isBooking}
              isCancelling={isCancelling}
              isCloning={isCloning}
              isToggling={isToggling}
              isDeleting={isDeleting}
            />
          </div>
        </div>
      </main>

      <Footer />

      {/* Modals */}
      {isEditModalOpen && itinerary && (
        <EditItineraryModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          itinerary={itinerary}
        />
      )}

      {isSmartStartOpen && (
        <SmartStartModal
          isOpen={isSmartStartOpen}
          onClose={() => setIsSmartStartOpen(false)}
          onConfirm={handleSmartStartConfirm}
          isLoading={isSmartStarting}
        />
      )}
    </div>
  );
}
