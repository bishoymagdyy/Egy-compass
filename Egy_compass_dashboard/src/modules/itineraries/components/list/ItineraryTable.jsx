"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Star, Eye, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Button } from "@/src/components/shared/ui/Button";

const getStatusVariant = (status) => {
  if (status === "Completed") return "success";
  if (status === "Confirmed") return "warning";
  if (status === "Cancelled") return "error";
  return "neutral";
};

export function ItineraryTable({
  itineraries,
  onView,
  onEdit,
  onDelete,
  onToggleFeatured,
  isTogglingFeatured,
  isDeleting,
}) {
  const t = useTranslations("Itineraries");
  const locale = useLocale();

  if (!itineraries?.length) {
    return (
      <div className="flex items-center justify-center min-h-[280px] px-6 text-center">
        <p className="text-on-surface/50 text-sm">
          {t("empty", { defaultValue: "No itineraries found for this filter." })}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile Card List */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:hidden">
        {itineraries.map((item) => (
          <article
            key={item._id}
            className="rounded-xl border border-outline-variant/15 bg-surface-container p-3 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-on-surface truncate">{item.title}</h3>
                <p className="text-[11px] text-on-surface/50 mt-1">
                  {new Date(item.createdAt).toLocaleDateString(
                    locale === "ar" ? "ar-EG" : locale === "fr" ? "fr-FR" : "en-US"
                  )}
                </p>
              </div>
              <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
            </div>

            <div className="flex items-center justify-between text-[11px] text-on-surface/60">
              <span>{t("table.creator", { defaultValue: "Creator" })}: {item.createdByRole}</span>
              <span>{t("table.items", { defaultValue: "Stops" })}: {item.items?.length || 0}</span>
            </div>

            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => onView(item.slug || item._id)}>
                <Eye className="w-4 h-4" />
              </Button>
              {item.createdByRole?.toLowerCase() !== "tourist" && (
                <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => onEdit(item.slug || item._id)}>
                  <Pencil className="w-4 h-4" />
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => onToggleFeatured(item._id)}
                disabled={isTogglingFeatured}
              >
                <Star className={`w-4 h-4 ${item.isFeatured ? "text-primary fill-primary/40" : ""}`} />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0 text-error border-error/30 hover:bg-error/10"
                onClick={() => onDelete(item._id)}
                disabled={isDeleting}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full min-w-[760px] xl:min-w-0">
          <thead>
            <tr className="border-b border-outline-variant/15 text-left text-[11px] uppercase tracking-wider text-on-surface/50">
              <th className="py-3 px-4">{t("table.title", { defaultValue: "Title" })}</th>
              <th className="py-3 px-4">{t("table.status", { defaultValue: "Status" })}</th>
              <th className="py-3 px-4">{t("table.creator", { defaultValue: "Creator" })}</th>
              <th className="py-3 px-4">{t("table.items", { defaultValue: "Stops" })}</th>
              <th className="py-3 px-4">{t("table.featured", { defaultValue: "Featured" })}</th>
              <th className="py-3 px-4">{t("table.createdAt", { defaultValue: "Created" })}</th>
              <th className="py-3 px-4 text-right">{t("table.actions", { defaultValue: "Actions" })}</th>
            </tr>
          </thead>
          <tbody>
            {itineraries.map((item) => (
              <tr
                key={item._id}
                className="border-b border-outline-variant/10 hover:bg-surface-container-high/40 transition-colors"
              >
                <td className="py-3 px-4 text-sm text-on-surface max-w-[220px] xl:max-w-[280px] truncate">{item.title}</td>
                <td className="py-3 px-4 min-w-[190px]">
                  <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                </td>
                <td className="py-3 px-4 text-sm text-on-surface/70">{item.createdByRole}</td>
                <td className="py-3 px-4 text-sm text-on-surface/70">{item.items?.length || 0}</td>
                <td className="py-3 px-4 text-sm text-on-surface/70">{item.isFeatured ? "Yes" : "No"}</td>
                <td className="py-3 px-4 text-sm text-on-surface/70">
                  {new Date(item.createdAt).toLocaleDateString(
                    locale === "ar" ? "ar-EG" : locale === "fr" ? "fr-FR" : "en-US"
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1 sm:gap-2">
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => onView(item.slug || item._id)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    {item.createdByRole?.toLowerCase() !== "tourist" && (
                      <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => onEdit(item.slug || item._id)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 w-8 p-0"
                      onClick={() => onToggleFeatured(item._id)}
                      disabled={isTogglingFeatured}
                    >
                      <Star className={`w-4 h-4 ${item.isFeatured ? "text-primary fill-primary/40" : ""}`} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 w-8 p-0 text-error border-error/30 hover:bg-error/10"
                      onClick={() => onDelete(item._id)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
