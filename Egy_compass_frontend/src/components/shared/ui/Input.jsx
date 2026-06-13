import * as React from "react"
import { cn } from "../../../utils/cn"
import { Typography } from "./Typography"

const Input = React.forwardRef(({ className, type, icon: Icon, label, error, rightElement, labelClassName, endAdornment, ...props }, ref) => {
  return (
    <div className="space-y-1.5 group w-full relative">
      <div className="flex items-center justify-between">
        {label && <Typography.Label className={cn("ml-1 group-focus-within:text-primary transition-none duration-0", labelClassName)}>{label}</Typography.Label>}
        {rightElement && <div className="text-xs">{rightElement}</div>}
      </div>
      <div className="relative w-full flex items-center">
        <input
          type={type}
          className={cn(
            "w-full bg-surface-container-highest border border-transparent text-on-surface text-sm rounded-lg py-3.5 px-4 focus:border-primary/50 focus:ring-1 focus:ring-primary transition-[box-shadow,border-color] duration-300 placeholder:text-on-surface-variant/40",
            error && "border-error focus:ring-error focus:border-error text-error",
            endAdornment && "pe-12",
            className
          )}
          ref={ref}
          {...props}
        />
        {endAdornment && (
          <div className="absolute end-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
            {endAdornment}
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
