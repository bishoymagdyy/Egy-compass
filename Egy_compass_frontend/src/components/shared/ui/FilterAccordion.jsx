"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export function FilterAccordion({ title, isOpenDefault = false, children }) {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  return (
    <div className="flex flex-col border-t border-outline-variant/10">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-6 py-4 hover:bg-surface-container-low transition-colors group w-full"
      >
        <span className="text-[11px] font-bold text-on-surface-variant group-hover:text-on-surface uppercase tracking-wider transition-colors">
          {title}
        </span>
        {isOpen ? (
          <ChevronUp size={14} className="text-on-surface-variant" />
        ) : (
          <ChevronDown size={14} className="text-on-surface-variant" />
        )}
      </button>
      
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col pb-4">
          {children}
        </div>
      </div>
    </div>
  );
}
