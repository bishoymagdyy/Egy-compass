import React from "react";
import { Pagination } from "./Pagination";
import { Typography } from "./Typography";
import { useTranslations } from "next-intl";

export function TablePaginationFooter({ 
  pagination, 
  onPageChange, 
  itemNameKey = "items", // Translation key for the item name (e.g. "bookings", "guides")
  namespace = "Dashboard"
}) {
  const tSpecific = useTranslations(namespace);
  const tGlobal = useTranslations("Dashboard");

  if (!pagination) return null;

  const limit = pagination.limit || 10;
  const total = pagination.total ?? pagination.totalResults ?? 0;
  
  const startItem = (pagination.page - 1) * limit + 1;
  const endItem = Math.min(pagination.page * limit, total);

  return (
    <div className="px-4 md:px-6 py-4 mt-auto flex flex-col md:flex-row items-center justify-between border-t border-outline-variant/10 gap-4 bg-surface-container-low w-full">
      <div className="flex items-center">
        <Typography.Body className="font-mono text-[10px] uppercase tracking-widest text-on-surface/40 whitespace-nowrap">
          {tGlobal("pagination.showing", { defaultValue: "Showing" })} <span className="text-primary font-bold">{startItem}-{endItem}</span> {tGlobal("pagination.of", { defaultValue: "of" })} <span className="text-primary font-bold">{total}</span> {tSpecific(itemNameKey, { defaultValue: itemNameKey })}
        </Typography.Body>
      </div>
      
      <Pagination 
        currentPage={pagination.page} 
        totalPages={pagination.totalPages} 
        onPageChange={onPageChange} 
      />
    </div>
  );
}
