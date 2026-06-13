"use client";
import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@/src/components/shared/ui/Typography';
import { Card } from '@/src/components/shared/ui/Card';
import { Table } from '@/src/components/shared/ui/Table';
import { Badge } from '@/src/components/shared/ui/Badge';
import { Button } from '@/src/components/shared/ui/Button';
import { TablePaginationFooter } from '@/src/components/shared/ui/TablePaginationFooter';
import { Select } from '@/src/components/shared/ui/Select';
import { useAdminReviews, useDeleteReview, useApproveReview } from '../../hooks/useReviews';
import { Star, ShieldAlert, CheckCircle, Trash2, Filter, StarRating } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/src/utils/cn';

export default function ReviewsPage() {
  const t = useTranslations("Reviews");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    targetType: '',
    isFlagged: '',
    isApproved: '',
    sort: 'newest'
  });

  // Convert string filter values to boolean/undefined for the hook
  const hookFilters = {
    page,
    limit: 10,
    sort: filters.sort,
    targetType: filters.targetType || undefined,
    isFlagged: filters.isFlagged === 'true' ? true : (filters.isFlagged === 'false' ? false : undefined),
    isApproved: filters.isApproved === 'true' ? true : (filters.isApproved === 'false' ? false : undefined),
  };

  const { data: reviewsData, isLoading } = useAdminReviews(hookFilters);
  const deleteMutation = useDeleteReview();
  const approveMutation = useApproveReview();

  const reviews = reviewsData?.results || [];
  const pagination = reviewsData?.pagination || { total: 0, totalPages: 1 };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="grow p-4 md:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-outline-variant/10 pb-6">
        <div>
          <Typography.Headline level={2} className="text-on-surface">
            {t("title", { fallback: "Review Moderation" })}
          </Typography.Headline>
          <Typography.Body className="text-on-surface-variant opacity-60 text-xs mt-1">
            {t("subtitle", { fallback: "Monitor guest testimonials and resolve flagged content." })}
          </Typography.Body>
        </div>

        <div className="flex items-center gap-3 bg-surface-container-low/50 p-1.5 rounded-xl border border-outline-variant/10">
          <div className="flex items-center px-2">
            <Filter className="w-3.5 h-3.5 text-on-surface-variant/40" />
          </div>
          
          <Select
            value={filters.targetType}
            onChange={(e) => handleFilterChange('targetType', e.target.value)}
            className="h-8 text-[11px] uppercase tracking-wider font-mono border-none bg-transparent min-w-[120px] focus:ring-0"
          >
            <option value="">{t("all_types", { fallback: "All Targets" })}</option>
            <option value="Landmark">Landmarks</option>
            <option value="Guide">Guides</option>
          </Select>

          <div className="w-px h-4 bg-outline-variant/20" />

          <Select
            value={filters.isFlagged}
            onChange={(e) => handleFilterChange('isFlagged', e.target.value)}
            className="h-8 text-[11px] uppercase tracking-wider font-mono border-none bg-transparent min-w-[120px] focus:ring-0"
          >
            <option value="">{t("all_statuses", { fallback: "Any Status" })}</option>
            <option value="true">{t("flagged_only", { fallback: "Flagged" })}</option>
            <option value="false">Unflagged</option>
          </Select>
        </div>
      </div>

      <Card className="bg-surface-container-low border-outline-variant/10 shadow-sm overflow-hidden min-h-[400px]">
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest">{t("table_reviewer", { fallback: "Reviewer" })}</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest">Date</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest">{t("table_target", { fallback: "Target" })}</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest">{t("table_rating", { fallback: "Rating" })}</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest w-1/4 text-center">{t("table_comment", { fallback: "Comment" })}</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest">{t("table_status", { fallback: "Status" })}</Table.Head>
              <Table.Head className="font-mono text-[10px] uppercase tracking-widest text-right">{t("table_actions", { fallback: "Actions" })}</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Table.Row key={i}>
                  <Table.Cell><div className="h-10 w-32 bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-4 w-16 bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-10 w-24 bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-4 w-12 bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-4 w-full bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-6 w-16 bg-surface-container rounded animate-pulse" /></Table.Cell>
                  <Table.Cell><div className="h-8 w-24 bg-surface-container rounded animate-pulse" /></Table.Cell>
                </Table.Row>
              ))
            ) : reviews.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={7} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center opacity-30">
                    <ShieldAlert className="w-12 h-12 mb-4" />
                    <Typography.Body className="italic">No reviews matching the search protocols.</Typography.Body>
                  </div>
                </Table.Cell>
              </Table.Row>
            ) : (
              reviews.map((review) => (
                <Table.Row key={review._id} className={cn(review.isFlagged && "bg-error/[0.04]")}>
                  <Table.Cell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">
                        {review.reviewerId 
                          ? `${review.reviewerId.firstName} ${review.reviewerId.lastName}` 
                          : 'Anonymous Guest'}
                      </span>
                      <span className="text-[10px] opacity-40 font-mono italic">Verified Guest</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-[10px] opacity-60 font-mono whitespace-nowrap">
                      {format(new Date(review.createdAt), 'yyyy-MM-dd')}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-xs">{review.targetName}</span>
                      <Badge variant="neutral" className="bg-surface-container-highest/50 font-mono text-[8px] uppercase tracking-tighter w-fit text-tertiary">
                        {review.targetType}
                      </Badge>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-1">
                      <span className="font-mono font-bold text-xs">{review.ratingScore}</span>
                      <Star className="w-3 h-3 text-tertiary fill-tertiary" />
                    </div>
                  </Table.Cell>
                  <Table.Cell className="min-w-[200px] max-w-md">
                    <p className="text-xs opacity-70 italic leading-relaxed">
                      "{review.comment || 'No comment indexing available.'}"
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-col gap-1">
                      {review.isFlagged && <Badge variant="error" className="text-[9px] uppercase tracking-tighter">FLAGGED</Badge>}
                      {!review.isApproved && !review.isFlagged && <Badge variant="warning" className="text-[9px] uppercase tracking-tighter">PENDING</Badge>}
                      {review.isApproved && !review.isFlagged && <Badge variant="success" className="text-[9px] uppercase tracking-tighter">APPROVED</Badge>}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {(review.isFlagged || !review.isApproved) && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-success hover:bg-success/10"
                          onClick={() => approveMutation.mutate(review._id)}
                          disabled={approveMutation.isPending}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-error hover:bg-error/10"
                        onClick={() => {
                          if (confirm("Permanently purge this feedback from the archives?")) {
                            deleteMutation.mutate(review._id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>

        {pagination.totalPages > 1 && (
          <TablePaginationFooter
            pagination={pagination}
            onPageChange={setPage}
            itemNameKey="table.reviews"
            namespace="Reviews"
          />
        )}
      </Card>

      <div className="text-center opacity-20">
        <Typography.HeaderMono className="text-[9px] uppercase tracking-[0.6em]">Heritage Review Moderated Enclave</Typography.HeaderMono>
      </div>
    </div>
  );
}
