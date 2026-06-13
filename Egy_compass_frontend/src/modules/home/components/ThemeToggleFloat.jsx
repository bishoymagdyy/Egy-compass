"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggleFloat() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by waiting for mount
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button 
        className="fixed bottom-8 right-8 z-[9999] p-4 bg-surface-container border border-outline text-on-surface rounded-full shadow-2xl flex items-center justify-center opacity-50 cursor-not-allowed"
        aria-label="Loading theme..."
      >
        <div className="w-6 h-6" />
      </button>
    );
  }

  return (
    <button 
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="fixed bottom-8 right-8 z-[9999] p-4 bg-surface-container border border-outline text-on-surface rounded-full shadow-2xl hover:scale-110 hover:border-primary transition-all flex items-center justify-center"
      title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
    >
      {theme === 'dark' ? <Sun size={24} className="text-[#e6c479]" /> : <Moon size={24} className="text-primary" />}
    </button>
  );
}
