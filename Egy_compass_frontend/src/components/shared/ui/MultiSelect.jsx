"use client";

import * as React from "react";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "../../../utils/cn";

/**
 * Premium Custom MultiSelect Component
 * Allows selecting multiple options.
 */
const MultiSelect = React.forwardRef(({ className, children, value = [], onChange, placeholder = "Select options...", ...props }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse children to get options data
  const options = React.Children.toArray(children)
    .filter(child => child.type === 'option')
    .map(child => ({
      value: child.props.value,
      label: child.props.children,
      disabled: child.props.disabled
    }));

  const selectedOptions = options.filter(opt => value.includes(String(opt.value)));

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
    const stringVal = String(val);
    let newValue;
    if (value.includes(stringVal)) {
      newValue = value.filter(v => v !== stringVal);
    } else {
      newValue = [...value, stringVal];
    }

    if (onChange) {
      onChange({ target: { value: newValue, name: props.name } });
    }
  };

  return (
    <div className={cn("relative min-w-[160px] group", className)} ref={containerRef}>
      {/* Trigger Area */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-xl border border-outline-variant/10 bg-surface-container-high px-4 py-2 text-[10px] uppercase tracking-widest text-on-surface ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all hover:border-primary/30",
          isOpen && "border-primary/50 ring-1 ring-primary/40"
        )}
      >
        <span className="truncate pr-2 font-bold text-primary italic">
          {selectedOptions.length > 0 ? `${selectedOptions.length} selected` : placeholder}
        </span>
        <ChevronDown className={cn("h-3 w-3 opacity-40 transition-transform duration-300", isOpen && "rotate-180 opacity-100 text-primary")} />
      </button>

      {/* Custom Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-[calc(100%+8px)] z-50 w-full min-w-32 overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <div className="p-1.5 max-h-[300px] overflow-y-auto custom-scrollbar">
            {options.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={cn(
                  "relative flex w-full cursor-pointer select-none items-center rounded-lg py-2.5 pl-3 pr-8 text-[10px] uppercase tracking-widest outline-none transition-colors hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary",
                  value.includes(String(opt.value)) ? "bg-primary/5 text-primary font-bold" : "text-on-surface/60"
                )}
              >
                <span className="truncate">{opt.label}</span>
                {value.includes(String(opt.value)) && (
                  <span className="absolute right-3 flex h-3.5 w-3.5 items-center justify-center">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
