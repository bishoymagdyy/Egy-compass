import * as React from "react"
import { cn } from "../../../utils/cn"
import { Typography } from "./Typography"

const Input = React.forwardRef(({ className, type, icon: Icon, label, error, ...props }, ref) => {
  return (
    <div className="space-y-2 w-full">
      {label && <Typography.Label className="ml-1">{label}</Typography.Label>}
      <div className="relative group w-full">
        <input
          type={type}
          className={cn(
            "w-full bg-surface-container-highest border border-transparent text-on-surface text-sm rounded-md py-3 md:py-4 px-4 md:px-5 focus:border-primary/50 focus:ring-1 focus:ring-primary transition-all placeholder:text-on-surface-variant/30",
            error && "border-error focus:ring-error focus:border-error text-error",
            className
          )}
          ref={ref}
          {...props}
        />
        {Icon && (
          <div className={cn(
            "absolute inset-e-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors",
            error ? "text-error" : "text-on-surface-variant/40 group-focus-within:text-primary"
          )}>
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>
      {error && (
        <span className="text-[10px] text-error font-mono tracking-wider ml-1 block">{error}</span>
      )}
    </div>
  )
})
Input.displayName = "Input"

export { Input }
