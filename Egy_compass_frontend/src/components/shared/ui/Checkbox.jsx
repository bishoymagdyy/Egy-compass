import * as React from "react"
import { cn } from "../../../utils/cn"

const Checkbox = React.forwardRef(({ className, label, description, ...props }, ref) => {
  return (
    <label className={cn("flex items-start gap-3 cursor-pointer group pt-1", className)}>
      <div className="relative mt-0.5 flex-shrink-0">
        <input type="checkbox" className="sr-only peer" ref={ref} {...props} />
        <div className="w-4 h-4 rounded-[4px] border border-outline/50 peer-checked:border-primary bg-surface-container transition-all" />
        <svg 
          className="absolute inset-0 m-auto w-2.5 h-2.5 opacity-0 peer-checked:opacity-100 text-primary transition-opacity" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          viewBox="0 0 12 12"
        >
          <path d="M1.5 6l3 3 6-6" />
        </svg>
      </div>
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <span className="text-[11px] text-on-surface-variant font-body leading-relaxed group-hover:text-on-surface transition-colors">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[10px] text-on-surface-variant/60 font-body">
              {description}
            </span>
          )}
        </div>
      )}
    </label>
  )
})
Checkbox.displayName = "Checkbox"

export { Checkbox }
