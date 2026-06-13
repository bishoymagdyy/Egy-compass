"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableHead, 
  TableCell 
} from "@/src/components/shared/ui/Table";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Button } from "@/src/components/shared/ui/Button";
import { Avatar } from "@/src/components/shared/ui/Avatar";
import { ChevronRight, CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";

export function GuideTable({ 
  guides = [], 
  variant = 'pending', // 'pending' or 'approved'
  onApprove, 
  onReject, 
  onViewProfile 
}) {
  const t = useTranslations("Guides");
  const router = useRouter();
  
  if (!guides || guides.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-full min-h-[300px] bg-surface-container/20 rounded-xl border border-outline-variant/10">
        <p className="text-on-surface/40 italic mb-2">
          {variant === 'pending' ? t("empty.no_pending") : t("empty.no_approved")}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          <TableRow isClickable={false}>
            <TableHead className="w-[30%]">{t("table.name")}</TableHead>
            {variant === 'pending' ? (
              <>
                <TableHead className="hidden md:table-cell">{t("table.languages")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("table.hourly_rate")}</TableHead>
                <TableHead className="w-24">{t("table.status")}</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </>
            ) : (
              <>
                <TableHead className="hidden sm:table-cell">{t("table.rating")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("table.cities")}</TableHead>
                <TableHead className="hidden lg:table-cell">{t("table.availability")}</TableHead>
                <TableHead className="hidden xl:table-cell">{t("table.earnings")}</TableHead>
                <TableHead className="text-end">{t("table.actions")}</TableHead>
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {guides.map((item) => {
            // Flatten user data depending on whether it's populated directly or nested
            const user = item.userId || item.user || {};
            const firstName = user.firstName || item.firstName || '';
            const lastName = user.lastName || item.lastName || '';
            const name = item.name || `${firstName} ${lastName}`.trim() || 'Unknown Guide';
            const profileId = item.slug || item._id; // We assume 'item' is the TourGuideProfile
            
            return (
              <TableRow 
                key={profileId} 
                isClickable={variant === 'approved'} 
                onClick={() => {
                  if (variant === 'approved') {
                    if (onViewProfile) onViewProfile(profileId);
                    else router.push(`/guides/${profileId}`);
                  }
                }}
              >
                {/* Name & Avatar */}
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={user.profileImage} fallback={name} size="sm" />
                    <span className="font-medium text-sm text-on-surface truncate max-w-[150px] sm:max-w-[200px]">
                      {name}
                    </span>
                  </div>
                </TableCell>

                {/* Pending Variation Columns */}
                {variant === 'pending' && (
                  <>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex gap-1 flex-wrap">
                        {(item.languagesSpoken || []).slice(0, 2).map((lang, idx) => (
                          <Badge key={idx} variant="neutral" className="text-[9px] py-[2px]">{lang}</Badge>
                        ))}
                        {item.languagesSpoken?.length > 2 && (
                          <span className="text-[10px] text-on-surface/50 font-mono tracking-widest pl-1 my-auto">+{item.languagesSpoken.length - 2}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="font-mono text-xs text-on-surface-variant font-medium">
                        {item.hourlyRate || 0} <span className="text-[9px] text-on-surface/40 uppercase tracking-widest">EGP</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="warning">{t("status.pending")}</Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 text-error hover:bg-error/10 hover:text-error rounded-full shrink-0" 
                          onClick={(e) => { e.stopPropagation(); onReject(profileId); }}
                          title={t("actions.reject")}
                        >
                          <XCircle className="w-5 h-5" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 text-success hover:bg-success/10 hover:text-success rounded-full shrink-0" 
                          onClick={(e) => { e.stopPropagation(); onApprove(profileId); }}
                          title={t("actions.approve")}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                )}

                {/* Approved Variation Columns */}
                {variant === 'approved' && (
                  <>
                    <TableCell className="hidden sm:table-cell">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-sm text-tertiary drop-shadow-sm">{item.rating?.toFixed(1) || '0.0'}</span>
                        <span className="text-[9px] text-on-surface/40 uppercase tracking-widest font-mono">{item.reviewCount || 0} reviews</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs text-on-surface/60 truncate max-w-[120px]">
                      {item.availableCities?.join(", ") || 'All Egypt'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {item.isAvailable ? (
                        <Badge variant="success">{t("status.available")}</Badge>
                      ) : (
                        <Badge variant="neutral">{t("status.unavailable")}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <span className="font-mono text-xs text-on-surface-variant">
                        EGP {(item.totalEarnings || 0).toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-end">
                      <span className="inline-flex material-symbols-outlined text-outline group-hover:text-tertiary transition-colors rtl:rotate-180 bg-surface-container-high group-hover:bg-tertiary/10 p-1.5 rounded-lg border border-outline-variant/10">
                        <ChevronRight size={16} />
                      </span>
                    </TableCell>
                  </>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
