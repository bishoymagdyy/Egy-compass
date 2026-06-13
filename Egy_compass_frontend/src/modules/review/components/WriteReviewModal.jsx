"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Star, X, Ticket } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { useCreateReview } from "../hooks/useReviews";
import { useRouter } from "@/src/i18n/navigation";

export function WriteReviewModal({ isOpen, onClose, targetId, targetType, onSuccess }) {
  const t = useTranslations("Explore.Reviews");
  const router = useRouter();
  
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isIneligible, setIsIneligible] = useState(false);

  const { mutate: createReview, isPending } = useCreateReview({
    onSuccess: (data) => {
      onSuccess?.(data);
      handleClose();
    }
  });

  if (!isOpen) return null;

  const handleClose = () => {
    setRating(0);
    setHoverRating(0);
    setComment("");
    setIsIneligible(false);
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) return;
    
    createReview({ targetId, targetType, ratingScore: rating, comment }, {
      onError: (error) => {
        if (error?.response?.status === 403) {
          setIsIneligible(true);
        }
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />
      
      <div 
        className="relative w-full max-w-md bg-surface-container-lowest border border-outline-variant/20 rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6 md:p-8">
          {isIneligible ? (
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mb-2">
                <Ticket size={28} className="text-error" />
              </div>
              <Typography.Headline level={3} className="font-black text-on-surface">
                {t("review_ineligible_title")}
              </Typography.Headline>
              <Typography.Body className="text-on-surface-variant mb-4">
                {t("review_ineligible_desc")}
              </Typography.Body>
              <Button onClick={() => router.push('/explore')} className="w-full">
                {t("explore_btn", { defaultValue: "Explore Landmarks" })}
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <Typography.Headline level={3} className="font-black text-on-surface mb-2">
                  {t("write_review_title")}
                </Typography.Headline>
                <Typography.Body className="text-sm text-on-surface-variant">
                  {t("write_review_subtitle")}
                </Typography.Body>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Star Picker */}
                <div className="flex flex-col gap-2 items-center p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                  <span className="text-xs font-mono uppercase tracking-widest text-on-surface-variant/60">
                    {t("rating_label")}
                  </span>
                  <div className="flex items-center gap-2" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        className="p-1 transition-transform hover:scale-110 active:scale-95"
                      >
                        <Star
                          size={32}
                          className={star <= (hoverRating || rating) 
                            ? "fill-tertiary text-tertiary" 
                            : "fill-surface-container-highest text-surface-container-highest"}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment Textarea */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="comment" className="text-xs font-mono uppercase tracking-widest text-on-surface-variant/60 ml-1">
                    {t("comment_label")}
                  </label>
                  <textarea
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t("comment_placeholder")}
                    className="w-full min-h-[120px] p-4 bg-surface-container-low border border-outline-variant/20 rounded-2xl text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none transition-all"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={rating === 0 || isPending}
                  isLoading={isPending}
                  className="w-full h-12 mt-2"
                >
                  {isPending ? t("submitting") : t("submit_review")}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
