import React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/src/components/shared/ui/Input";
import { Search } from "lucide-react";

export function GuideFilterBar({ searchQuery, onSearchChange }) {
  const t = useTranslations("Common");
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full mb-6 items-center">
      <div className="relative w-full sm:w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/40 w-4 h-4 rtl:left-auto rtl:right-3" />
        <Input 
          className="pl-10 rtl:pr-10 rtl:pl-4 bg-surface-container border-outline-variant/20 focus:border-tertiary/50" 
          placeholder={t("search")} 
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
}
