import * as React from "react"
import { cn } from "../../../utils/cn"

/**
 * Shared Avatar component for Users and Guides.
 * Shows image if available, else initials on a golden-textured background.
 */
export function Avatar({ src, name = "User", size = "md", className }) {
  const [hasError, setHasError] = React.useState(false);

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
    : "??";

  const sizeClasses = {
    sm: "w-8 h-8 text-[10px]",
    md: "w-10 h-10 text-xs",
    lg: "w-14 h-14 text-sm",
    xl: "w-20 h-20 text-lg",
  };

  return (
    <div
      className={cn(
        "relative rounded-lg overflow-hidden border border-outline-variant/10 shadow-sm flex-shrink-0",
        sizeClasses[size] || sizeClasses.md,
        className
      )}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-mono font-bold uppercase tracking-tighter">
          {initials}
          {/* Subtle Texture Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />
        </div>
      )}
    </div>
  );
}
