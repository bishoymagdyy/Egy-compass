"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Search, RefreshCw } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Input } from "@/src/components/shared/ui/Input";

export function UserFilters({ search, onSearchChange, onRefetch }) {
  const t = useTranslations("Users");

  return (
    <Card className="p-4 bg-surface-container-low border-outline-variant/10 shadow-sm">
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full lg:max-w-md lg:grow group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/40 group-focus-within:text-primary transition-colors" />
          <Input
            placeholder={t("search_placeholder")}
            className="pl-10 bg-surface-container border-outline-variant/5 focus:border-primary/30 transition-all"
            value={search}
            onChange={onSearchChange}
          />
        </div>

        <div className="ms-auto flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 text-on-surface/40 hover:text-primary transition-colors"
            onClick={onRefetch}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
