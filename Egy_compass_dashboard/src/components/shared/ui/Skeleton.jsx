import { cn } from "@/src/utils/cn";

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-surface-container-highest/20", className)}
      {...props}
    />
  );
}
