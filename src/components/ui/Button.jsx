import { Loader2 } from "lucide-react"
import { cn } from "@/utils/cn"

/**
 * variants
 *   primary      main action (one per screen)
 *   secondary    neutral outline
 *   ghost        low emphasis (table actions, "Clear")
 *   danger       solid red   - confirm destructive (Block, Reject, Terminate)
 *   danger-soft  tinted red  - open a destructive flow (Block user)
 *   info         solid blue  - confirm restrictive (Freeze)
 *   info-soft    tinted blue - open a restrictive flow (Freeze wallet)
 *   success-soft tinted green - undo a restriction (Unfreeze, Unblock)
 */
const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-subtle",
  ghost: "text-secondary hover:bg-subtle hover:text-ink",
  danger: "bg-danger text-white hover:bg-brand-dark",
  "danger-soft": "bg-danger-bg text-danger-text hover:bg-danger hover:text-white",
  info: "bg-info text-white hover:bg-info-text",
  "info-soft": "bg-info-bg text-info-text hover:bg-info hover:text-white",
  "success-soft": "bg-success-bg text-success-text hover:bg-success hover:text-white",
}
const SIZES = {
  md: "h-control rounded-pill px-5",
  sm: "h-control-sm rounded-sm px-3",
  icon: "size-control rounded-pill justify-center",
}

export default function Button({ variant = "primary", size = "md", icon: Icon, loading, className, children, disabled, ...props }) {
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center gap-inline text-body-strong transition-colors disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4" strokeWidth={1.75} />}
      {children}
    </button>
  )
}
