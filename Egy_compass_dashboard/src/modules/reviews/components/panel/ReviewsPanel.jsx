import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@/src/components/shared/ui/Typography';
import { Card } from '@/src/components/shared/ui/Card';
import { ReviewCard } from '@/src/components/shared/ui/ReviewCard';
import { StarRating } from '@/src/components/shared/ui/StarRating';
import { TablePaginationFooter } from '@/src/components/shared/ui/TablePaginationFooter';
import { Select } from '@/src/components/shared/ui/Select';
import { useTargetReviews, useDeleteReview, useApproveReview } from '../../hooks/useReviews';
import { Star, MessageSquare, Filter, LayoutGrid } from 'lucide-react';
import { cn } from '@/src/utils/cn';

/**
 * Reusable Reviews Panel for Landmark and Guide detail pages.
 */
export function ReviewsPanel({ targetId, targetType, targetName }) {
  const t = useTranslations("Reviews");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('newest');

  const { data: reviewsData, isLoading } = useTargetReviews(targetId, { page, limit: 5, sort });
  const deleteMutation = useDeleteReview();
  const approveMutation = useApproveReview();

  const reviews = reviewsData?.results || [];
  const pagination = reviewsData?.pagination || { total: 0, totalPages: 1 };
  const summary = reviewsData?.summary || { averageRating: 0, totalCount: 0, counts: {} };

  if (isLoading && !reviewsData) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-40 bg-surface-container-low rounded-2xl border border-outline-variant/10" />
        <div className="h-32 bg-surface-container-low rounded-2xl border border-outline-variant/10" />
        <div className="h-32 bg-surface-container-low rounded-2xl border border-outline-variant/10" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Rating Summary Card */}
        <Card className="w-full lg:w-1/3 p-6 bg-surface-container-low border-outline-variant/10 shadow-sm flex flex-col justify-center items-center text-center space-y-4">
          <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold mb-2">
            {t("avg_rating", { fallback: "Average Rating" })}
          </Typography.HeaderMono>
          
          <div className="relative">
            <Typography.Headline level={1} className="text-6xl font-serif text-primary">
              {summary.averageRating.toFixed(1)}
            </Typography.Headline>
            <div className="absolute -top-1 -right-4">
              <Star className="w-4 h-4 text-tertiary fill-tertiary" />
            </div>
          </div>

          <StarRating rating={summary.averageRating} size="lg" />
          
          <Typography.Body className="text-sm opacity-40 font-mono">
            {summary.totalCount} {t("total_reviews", { fallback: "Verified Testimonials" })}
          </Typography.Body>
        </Card>

        {/* Distribution Bars */}
        <Card className="w-full lg:w-2/3 p-6 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-4">
          <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold mb-4">
            {t("rating_distribution", { fallback: "Rating Distribution" })}
          </Typography.HeaderMono>
          
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.counts[star.toString()] || 0;
              const percentage = summary.totalCount > 0 ? (count / summary.totalCount) * 100 : 0;
              
              return (
                <div key={star} className="flex items-center gap-4 group">
                  <span className="text-[10px] font-mono text-on-surface-variant/60 w-4">{star}★</span>
                  <div className="flex-grow h-1.5 bg-surface-container rounded-full overflow-hidden border border-outline-variant/5">
                    <div 
                      className="h-full bg-gradient-to-r from-tertiary/20 to-tertiary transition-all duration-700 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-on-surface-variant/40 w-8 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Reviews List Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-outline-variant/10 pb-4">
          <Typography.Headline level={3} className="text-on-surface flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary/50" />
            {t("panel_title", { fallback: "Guest Registry" })}
          </Typography.Headline>

          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-widest text-on-surface-variant/40 font-mono">
                <Filter className="w-3 h-3" />
                {t("sort_by", { fallback: "Sort Archives" })}
             </div>
             <Select 
                value={sort} 
                onChange={(e) => setSort(e.target.value)}
                className="h-9 text-[11px] font-mono uppercase border-outline-variant/10 bg-surface-container-low"
             >
                <option value="newest">{t("sort_newest", { fallback: "Newest first" })}</option>
                <option value="top">{t("sort_top", { fallback: "Top rated" })}</option>
                <option value="lowest">{t("sort_lowest", { fallback: "Lowest rated" })}</option>
             </Select>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center bg-surface-container-low rounded-3xl border border-dashed border-outline-variant/20">
            <Star className="w-12 h-12 mb-4 text-on-surface/10" strokeWidth={1} />
            <Typography.Body className="text-sm opacity-40 italic max-w-xs">
              {t("no_reviews", { fallback: "No historical testimonials have been indexed for this entity yet." })}
            </Typography.Body>
          </div>
        ) : (
          <div className="bg-surface-container-low rounded-2xl border border-outline-variant/10 shadow-sm overflow-hidden flex flex-col">
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 p-6 flex-grow">
              {reviews.map((review) => (
                <ReviewCard 
                  key={review._id} 
                  review={review} 
                  showActions={true}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onApprove={(id) => approveMutation.mutate(id)}
                />
              ))}
            </div>
            {pagination.totalPages > 1 && (
              <TablePaginationFooter 
                pagination={pagination} 
                onPageChange={setPage} 
                itemNameKey="table.reviews"
                namespace="Reviews"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
