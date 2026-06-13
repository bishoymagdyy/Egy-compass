import * as React from "react"
import { cn } from "../../../utils/cn"
import { Typography } from "./Typography"

/**
 * Dashboard Card component following "Gilded Curator" aesthetics.
 */
const Card = React.forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "bg-surface-container-low rounded-2xl border border-outline-variant/10 shadow-lg flex flex-col h-full overflow-hidden",
      className
    )}
    {...props}
  >
    {children}
  </div>
))
Card.displayName = "Card"

const CardHeader = React.forwardRef(({ className, title, description, actions, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("p-6 md:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6", className)}
    {...props}
  >
    <div className="space-y-1.5">
      {title && (
        <Typography.Headline level={4} className="text-xl font-headline italic">
          {title}
        </Typography.Headline>
      )}
      {description && (
        <Typography.HeaderMono className="text-[10px] opacity-40 uppercase tracking-[0.2em]">
          {description}
        </Typography.HeaderMono>
      )}
    </div>
    {actions && (
      <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
        {actions}
      </div>
    )}
  </div>
))
CardHeader.displayName = "CardHeader"

const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 md:px-8 pb-6 md:pb-8 flex-1", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-6 md:px-8 py-6 border-t border-outline-variant/10 flex items-center justify-center", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardContent, CardFooter }
