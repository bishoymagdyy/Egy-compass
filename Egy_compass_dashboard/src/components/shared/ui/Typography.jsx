import * as React from "react"
import { cn } from "../../../utils/cn"

const Typography = {
  Headline: ({ className, children, level = 1, ...props }) => {
    const Tag = `h${level}`;
    return (
      <Tag
        className={cn(
          "font-headline tracking-tight text-on-surface",
          {
            "text-4xl md:text-5xl lg:text-6xl": level === 1,
            "text-3xl md:text-4xl lg:text-5xl": level === 2,
            "text-2xl md:text-3xl": level === 3,
            "text-xl md:text-2xl": level === 4,
          },
          className
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  },

  Label: ({ className, children, ...props }) => {
    return (
      <label
        className={cn(
          "font-label text-[10px] uppercase tracking-widest text-on-surface-variant block",
          className
        )}
        {...props}
      >
        {children}
      </label>
    );
  },

  HeaderMono: ({ className, children, ...props }) => {
    return (
      <span
        className={cn(
          "font-mono text-[10px] uppercase tracking-[0.3em] text-primary/80 block",
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  },
  
  Body: ({ className, children, ...props }) => {
    return (
      <p className={cn("font-body text-on-surface-variant/80 text-sm leading-relaxed", className)} {...props}>
        {children}
      </p>
    );
  }
};

export { Typography }
