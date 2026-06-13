"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { GuideTable } from "./GuideTable";
import { GuideFilterBar } from "./GuideFilterBar";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useApprovedGuides } from "../../hooks/useGuides";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";

export function GuideList() {
  const t = useTranslations("Guides");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useApprovedGuides({ page, limit: 10, search });

  const guides = data?.results || [];
  const pagination = data?.pagination || { totalPages: 1, page: 1, totalResults: 0 };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <Typography.Headline level={4} className="text-on-surface">
            {t("tabs.directory")}
          </Typography.Headline>
          <Typography.Body className="text-on-surface-variant/70 text-sm mt-1">
            {t("directory_subtitle")}
          </Typography.Body>
        </div>
        <div className="mt-4 sm:mt-0 w-full sm:w-auto">
          <GuideFilterBar searchQuery={search} onSearchChange={(val) => { setSearch(val); setPage(1); }} />
        </div>
      </div>

      <div className="flex-grow flex flex-col bg-surface-container-low rounded-xl border border-outline-variant/10 shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center items-center flex-1"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
        ) : (
          <>
            <GuideTable 
              guides={guides} 
              variant="approved" 
            />
            {!isLoading && guides.length > 0 && (
              <TablePaginationFooter 
                pagination={pagination} 
                onPageChange={setPage} 
                itemNameKey="table.guides"
                namespace="Guides"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
