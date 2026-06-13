"use client";

import * as React from "react";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { cn } from "../../../utils/cn";
import { Badge } from "./Badge";

/**
 * Premium Custom MultiSelect Component
 */
const MultiSelect = React.forwardRef(({ className, options = [], value = [], onChange, placeholder = "Select options..." }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    let newValue;
    if (value.includes(val)) {
      newValue = value.filter(v => v !== val);
    } else {
      newValue = [...value, val];
    }
    if (onChange) onChange(newValue);
  };

  const removeValue = (e, val) => {
    e.stopPropagation();
    if (onChange) onChange(value.filter(v => v !== val));
  };

  return (
    <div className={cn("relative min-w-[200px] w-full", className)} ref={containerRef}>
      {/* Trigger Area */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "min-h-11 w-full rounded-xl border border-outline-variant/10 bg-background px-3 py-2 text-sm text-on-surface ring-offset-background cursor-pointer transition-all hover:border-primary/30 flex flex-wrap gap-2 items-center",
          isOpen && "border-primary/50 ring-1 ring-primary/40"
        )}
      >
        {value.length === 0 ? (
          <span className="text-on-surface/50 text-[10px] uppercase tracking-widest pl-1">{placeholder}</span>
        ) : (
          value.map((v) => {
            const opt = options.find(o => o.value === v);
            return (
              <Badge key={v} className="bg-primary/10 text-primary border-primary/20 pr-1 flex items-center gap-1 font-mono text-[10px] uppercase">
                {opt ? opt.label : v}
                <button
                  type="button"
                  onClick={(e) => removeValue(e, v)}
                  className="hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            );
          })
        )}
        <ChevronDown className={cn("ml-auto h-4 w-4 opacity-40 transition-transform duration-300 shrink-0", isOpen && "rotate-180 opacity-100 text-primary")} />
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-[calc(100%+8px)] z-50 w-full min-w-[12rem] overflow-hidden rounded-xl border border-outline-variant/20 bg-background shadow-2xl animate-in fade-in duration-200">
          <div className="p-1.5 max-h-[300px] overflow-y-auto custom-scrollbar flex flex-col gap-1">
            {options.map((opt) => {
              const isSelected = value.includes(opt.value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    "relative flex w-full cursor-pointer select-none items-center rounded-lg py-2 pl-3 pr-8 text-[11px] uppercase tracking-widest outline-none transition-colors hover:bg-primary/10 hover:text-primary",
                    isSelected ? "bg-primary/5 text-primary font-bold" : "text-on-surface/80"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <span className="absolute right-3 flex h-4 w-4 items-center justify-center">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});

MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
