import React from "react";
import { Button } from "./Button";
import { cn } from "@/src/utils/cn";
import { useTranslations } from "next-intl";

export function Pagination({ 
    currentPage: rawCurrentPage, 
    totalPages: rawTotalPages, 
    onPageChange, 
    className 
}) {
  const t = useTranslations("Dashboard");
  
  const currentPage = Number(rawCurrentPage) || 1;
  const totalPages = Number(rawTotalPages) || 1;

  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  
  // Logical range for showing pages (e.g., 1 ... 4 5 6 ... 10)
  const getVisiblePages = () => {
    if (totalPages <= 7) return pages;
    
    if (currentPage <= 4) return [...pages.slice(0, 5), '...', totalPages];
    if (currentPage >= totalPages - 3) return [1, '...', ...pages.slice(totalPages - 5)];
    
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  return (
    <nav className={cn("flex items-center justify-center gap-2 sm:gap-4 w-full sm:w-auto", className)}>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 sm:px-4 py-2 flex-shrink-0 border-outline-variant/20 rounded-md font-label text-[10px] uppercase tracking-widest text-on-surface/60 hover:border-primary hover:text-primary transition-all h-8 min-h-0"
      >
        {t("pagination.previous", { defaultValue: "Previous" })}
      </Button>
      
      <div className="hidden sm:flex items-center gap-1">
        {getVisiblePages().map((page, idx) => (
          <React.Fragment key={idx}>
            {page === '...' ? (
              <span className="px-2 text-on-surface/30 text-xs">...</span>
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
        {t("pagination.next", { defaultValue: "Next" })}
      </Button>
    </nav>
  );
}
