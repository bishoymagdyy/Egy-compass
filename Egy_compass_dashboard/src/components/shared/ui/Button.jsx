import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "../../../utils/cn"
import { Loader2 } from "lucide-react"
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "gold-gradient text-on-primary font-label uppercase tracking-[0.15em] font-bold hover:brightness-110 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/40 hover:scale-[0.98]",
        ghost: "hover:bg-surface-variant hover:text-primary text-on-surface-variant",
        outline: "border border-outline-variant/30 text-on-surface hover:border-primary/50 transition-colors",
        surface: "bg-surface-container border border-outline-variant/20 hover:bg-surface-container-highest hover:border-primary/30 text-on-surface shadow-sm transition-all",
        link: "text-primary underline-offset-4 hover:underline font-label uppercase tracking-widest text-[10px]",
      },
      size: {
        default: "h-12 md:h-14 px-6 md:px-8 py-3 md:py-5", // Responsive height and padding
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-14 md:h-16 rounded-md px-8 md:px-10 text-sm md:text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)



const Button = React.forwardRef(({ className, variant, size, asChild = false, isLoading, children, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }), "relative")}
      ref={ref}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="opacity-0">{children}</span>
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        </>
      ) : (
        children
      )}
    </Comp>
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
