import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/src/utils/cn";
import { useTranslations } from "next-intl";

export function Pagination({ 
    currentPage, 
    totalPages, 
    onPageChange, 
    className 
}) {
  const t = useTranslations("Common.pagination");
  
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  
  // Logical range for showing max 5 items (e.g., 1 ... 5 ... 10)
  const getVisiblePages = () => {
    if (totalPages <= 5) return pages;
    
    if (currentPage <= 3) return [1, 2, 3, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    
    return [1, '...', currentPage, '...', totalPages];
  };

  return (
    <nav className={cn("flex items-center justify-center gap-2 sm:gap-4 w-full mt-4", className)}>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 sm:px-4 py-2 flex-shrink-0 border-outline-variant/20 rounded-md font-label text-[10px] uppercase tracking-widest text-on-surface/60 hover:border-primary hover:text-primary transition-all h-8 min-h-0"
      >
        {t("previous", { defaultValue: "Previous" })}
      </Button>
      
      <div className="flex items-center gap-1">
        {getVisiblePages().map((page, idx) => (
          <React.Fragment key={idx}>
            {page === '...' ? (
              <span className="px-1 sm:px-2 opacity-30 text-xs">...</span>
            ) : (
              <Button
                variant={currentPage === page ? "primary" : "ghost"}
                size="sm"
                onClick={() => onPageChange(page)}
                className={cn(
                  "h-8 w-8 min-w-0 p-0 font-mono text-xs rounded-md transition-colors",
                  currentPage === page 
                    ? "bg-primary text-on-primary shadow-md shadow-primary/20" 
                    : "text-on-surface/60 border border-transparent hover:border-outline-variant/10"
                )}
              >
                {page}
              </Button>
            )}
          </React.Fragment>
        ))}
      </div>

      <Button 
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 sm:px-4 py-2 flex-shrink-0 bg-primary/90 border border-primary/20 rounded-md font-label text-[10px] uppercase tracking-widest text-on-primary hover:bg-primary transition-all shadow-lg shadow-primary/5 h-8 min-h-0"
      >
        {t("next", { defaultValue: "Next" })}
      </Button>
    </nav>
  );
}
