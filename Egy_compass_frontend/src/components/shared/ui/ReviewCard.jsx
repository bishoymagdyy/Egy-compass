import React from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { Trash2, CheckCircle, Flag, MoreVertical } from 'lucide-react';
import { Avatar } from './Avatar';
import { StarRating } from './StarRating';
import { Badge } from './Badge';
import { Typography } from './Typography';
import { Button } from './Button';
import { cn } from '@/src/utils/cn';

/**
 * Shared ReviewCard component for displaying guest feedback.
 */
export function ReviewCard({
  review,
  onDelete,
  onApprove,
  onFlag,
  showActions = false,
  currentUserId = null,
  className
}) {
  const t = useTranslations("Reviews");

  if (!review) return null;

  const {
    reviewerId,
    ratingScore,
    comment,
    createdAt,
    isFlagged,
    isApproved
  } = review;

  const reviewerName = reviewerId
    ? `${reviewerId.firstName} ${reviewerId.lastName}`
    : 'Anonymous Guest';

  const isOwner = currentUserId && reviewerId?._id === currentUserId;
  const canFlag = currentUserId && !isOwner;

  return (
    <div className={cn(
      "p-5 rounded-2xl border bg-surface-container-low transition-all hover:bg-surface-container-low/80 animate-in fade-in slide-in-from-bottom-2",
      isFlagged ? "border-error/20 bg-error/[0.02]" : "border-outline-variant/10",
      !isApproved && !isFlagged ? "border-warning/20 opacity-80" : "",
      className
    )}>
      <div className="flex justify-between items-start gap-4">
        <div className="flex gap-4 min-w-0">
          <Avatar
            name={reviewerName}
            src={reviewerId?.profilePhoto}
            size="md"
            className="ring-1 ring-outline-variant/5"
          />
          <div className="flex flex-col min-w-0">
            <Typography.Body className="font-bold text-on-surface truncate">
              {reviewerName}
            </Typography.Body>
            <div className="flex items-center gap-2 mt-0.5">
              <StarRating rating={ratingScore} size="sm" />
              <span className="text-[10px] text-on-surface-variant/50 font-mono uppercase tracking-wider">
                {format(new Date(createdAt), 'MMM dd, yyyy')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isFlagged && (
            <Badge variant="error" className="text-[9px] uppercase tracking-tighter px-1.5 py-0">
              {t("flagged_label", { fallback: "Flagged" })}
            </Badge>
          )}
          {!isApproved && !isFlagged && (
            <Badge variant="warning" className="text-[9px] uppercase tracking-tighter px-1.5 py-0">
              {t("pending_label", { fallback: "Pending Approval" })}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Typography.Body className="text-sm text-on-surface-variant leading-relaxed">
          {comment || <span className="italic opacity-40">No comment provided.</span>}
        </Typography.Body>
      </div>

      {showActions && (
        <div className="mt-5 pt-4 border-t border-outline-variant/5 flex items-center justify-end gap-2">
          {onApprove && (!isApproved || isFlagged) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onApprove(review._id)}
              className="text-success hover:bg-success/10 h-8 px-3 text-[11px] font-mono uppercase tracking-widest"
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
              {t("approve_btn", { fallback: "Approve" })}
            </Button>
          )}

          {onFlag && !isFlagged && canFlag && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onFlag(review._id)}
              className="text-warning hover:bg-warning/10 h-8 px-3 text-[11px] font-mono uppercase tracking-widest"
            >
              <Flag className="w-3.5 h-3.5 mr-1.5" />
              {t("flag_btn", { fallback: "Flag" })}
            </Button>
          )}

          {onDelete && isOwner && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(review._id)}
              className="text-error hover:bg-error/10 h-8 px-3 text-[11px] font-mono uppercase tracking-widest"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              {t("delete_btn", { fallback: "Delete" })}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
