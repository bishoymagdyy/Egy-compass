import React, { useState, useRef, useEffect } from "react";
import { Clock, ChevronDown } from "lucide-react";
import { Typography } from "./Typography";

const generateTimeOptions = () => {
  const options = [];
  for (let h = 0; h < 24; h++) {
    for (let m of ["00", "30"]) {
      const isPM = h >= 12;
      const displayH = h % 12 === 0 ? 12 : h % 12;
      const ampm = isPM ? "PM" : "AM";
      const label = `${displayH.toString().padStart(2, "0")}:${m} ${ampm}`;
      const value = `${h.toString().padStart(2, "0")}:${m}`;
      options.push({ label, value });
    }
  }
  return options;
};

const TIME_OPTIONS = generateTimeOptions();

export function TimePicker({ value, onChange, placeholder = "Select time", className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedRef = useRef(null);

  // Format 24h to 12h for display
  const getDisplayLabel = (val) => {
    if (!val) return null;
    const option = TIME_OPTIONS.find((opt) => opt.value === val);
    if (option) return option.label;
    
    // Fallback if they somehow passed an exact minute like "14:15"
    const [h, m] = val.split(":");
    const hour = parseInt(h, 10);
    const isPM = hour >= 12;
    const displayH = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayH.toString().padStart(2, "0")}:${m} ${isPM ? "PM" : "AM"}`;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll to selected option when opened
  useEffect(() => {
    if (isOpen && selectedRef.current) {
      selectedRef.current.scrollIntoView({ block: "center" });
    }
  }, [isOpen]);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-surface-container-highest border border-outline-variant/10 hover:border-primary/40 rounded-xl px-4 py-3 text-on-surface font-mono flex items-center justify-between transition-all group focus:outline-none focus:ring-1 focus:ring-primary"
      >
        <span className="flex items-center gap-2 overflow-hidden">
          <Clock className="w-4 h-4 text-primary/70 shrink-0 group-hover:text-primary transition-colors" />
          {value ? (
            <span className="font-bold tracking-widest whitespace-nowrap text-[13px] md:text-sm">{getDisplayLabel(value)}</span>
          ) : (
            <span className="text-on-surface/40 uppercase tracking-widest whitespace-nowrap text-xs md:text-sm">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-on-surface/50 shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-2 bg-surface-container-highest border border-outline-variant/20 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-[240px] overflow-y-auto scrollbar-thin scrollbar-thumb-surface-container-highest hover:scrollbar-thumb-outline-variant/20">
            <div className="p-2 flex flex-col gap-1">
              {TIME_OPTIONS.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    ref={isSelected ? selectedRef : null}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`w-full text-left px-4 py-2.5 rounded-lg font-mono text-sm tracking-widest transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-primary/10 text-primary font-bold"
                        : "text-on-surface/70 hover:bg-surface-container hover:text-on-surface"
                    }`}
                  >
                    {option.label}
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
