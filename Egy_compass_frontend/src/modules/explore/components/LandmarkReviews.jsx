"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { ReviewCard } from "@/src/components/shared/ui/ReviewCard";
import { ReviewSummaryBar } from "@/src/components/shared/ui/ReviewSummaryBar";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useLandmarkReviews } from "../hooks/useLandmarks";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { PenLine } from "lucide-react";
import { useAuthStore } from "@/src/stores/authStore";
import LoginRequiredModal from "./LoginRequiredModal";
import { WriteReviewModal } from "@/src/modules/review/components/WriteReviewModal";
import { FlagReviewModal } from "@/src/modules/review/components/FlagReviewModal";
import { useDeleteReview } from "@/src/modules/review/hooks/useReviews";
import { useQueryClient } from "@tanstack/react-query";


const getSortTabs = (tRev) => [
  { value: "newest", label: tRev("sort_newest") },
  { value: "top", label: tRev("sort_top") },
  { value: "lowest", label: tRev("sort_lowest") },
];

/**
 * LandmarkReviews — Full reviews section with summary bar, sort tabs, paginated list.
 */
export default function LandmarkReviews({ landmarkId }) {
  const t = useTranslations("Explore.Detail");
  const tRev = useTranslations("Explore.Reviews");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  
  const { user, isAuthenticated, role } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [flagTargetId, setFlagTargetId] = useState(null);

  const { mutate: deleteReview } = useDeleteReview({
    onSuccess: () => queryClient.invalidateQueries(["landmark_reviews", landmarkId])
  });

  const { data, isLoading } = useLandmarkReviews(landmarkId, { page, limit: 5, sort });

  const handleSortChange = (newSort) => {
    setSort(newSort);
    setPage(1);
  };

  const handleWriteClick = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
    } else {
      setIsWriteModalOpen(true);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ── Section Header ── */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
          <MessageSquare size={18} className="text-primary" />
        </div>
        <div>
          <Typography.Headline level={2} className=" text-2xl font-black text-on-surface">{t("reviews")}</Typography.Headline>
          {!isLoading && data?.summary?.totalCount > 0 && (
            <p className="font-mono text-[10px] text-on-surface-variant/60 uppercase tracking-widest">
              {data.summary.totalCount} {data.summary.totalCount === 1 ? tRev("review") : tRev("reviews")}
            </p>
          )}
        </div>
        
        {(!isAuthenticated || role === 'Tourist') && (
          <Button 
            className="ml-auto flex items-center gap-2 h-10 px-4"
            onClick={handleWriteClick}
          >
            <PenLine size={16} />
            <span className="hidden sm:inline">{tRev("write_review_btn")}</span>
          </Button>
        )}
      </div>

      {/* ── Rating Summary Bar ── */}
      <ReviewSummaryBar
        summary={isLoading ? null : data?.summary}
        isLoading={isLoading}
      />

      {/* ── Sort Tabs ── */}
      {(!isLoading && data?.summary?.totalCount > 0) && (
        <div className="flex items-center gap-1 p-1 bg-surface-container rounded-xl border border-outline-variant/10 w-fit">
          {getSortTabs(tRev).map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleSortChange(tab.value)}
              className={`px-4 py-2 rounded-lg font-mono text-[10px] uppercase tracking-widest font-bold transition-all ${
                sort === tab.value
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Loading Skeletons ── */}
      {isLoading && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-5 rounded-2xl border border-outline-variant/10 bg-surface-container-low flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-11 h-11 rounded-full" />
                <div className="flex flex-col gap-2 flex-1">
                  <Skeleton className="h-3 w-36 rounded-full" />
                  <Skeleton className="h-2.5 w-24 rounded-full" />
                </div>
                <Skeleton className="h-3 w-16 rounded-full" />
              </div>
              <Skeleton className="h-2.5 w-full rounded-full" />
              <Skeleton className="h-2.5 w-4/5 rounded-full" />
              <Skeleton className="h-2.5 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* ── Empty State ── */}
      {!isLoading && !data?.results?.length && (
        <div className="flex flex-col items-center justify-center py-14 gap-3 rounded-2xl border border-outline-variant/10 bg-surface-container-low">
          <MessageSquare size={36} className="text-on-surface-variant/20" />
          <Typography.Body className=" text-on-surface-variant/60 text-sm">{t("no_reviews")}</Typography.Body>
        </div>
      )}

      {/* ── Reviews List ── */}
      {!isLoading && data?.results?.length > 0 && (
        <>
          <div className="flex flex-col gap-4">
            {data.results.map((review) => (
              <ReviewCard 
                key={review._id} 
                review={review} 
                showActions={true} 
                currentUserId={user?._id}
                onDelete={(id) => deleteReview(id)}
                onFlag={(id) => setFlagTargetId(id)}
              />
            ))}
          </div>
          {data.pagination.totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={data.pagination.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {/* ── Modals ── */}
      {isLoginModalOpen && (
        <LoginRequiredModal onClose={() => setIsLoginModalOpen(false)} />
      )}
      
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        targetId={landmarkId}
        targetType="Landmark"
        onSuccess={() => queryClient.invalidateQueries(["landmark_reviews", landmarkId])}
      />
      
      <FlagReviewModal
        isOpen={!!flagTargetId}
        onClose={() => setFlagTargetId(null)}
        reviewId={flagTargetId}
        onSuccess={() => queryClient.invalidateQueries(["landmark_reviews", landmarkId])}
      />
    </div>
  );
}
