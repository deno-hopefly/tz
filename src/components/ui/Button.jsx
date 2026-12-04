import { Loader2 } from "lucide-react"
import { cn } from "@/utils/cn"

/**
 * variants
 *   primary      main action (one per screen)
 *   secondary    neutral outline
 *   ghost        low emphasis (table actions, "Clear")
 *   danger       solid red   - confirm destructive (Block, Reject, Terminate)
 *   danger-soft  outline, red text  - open a destructive flow (Block user)
 *   success      solid green - approve / confirm a positive decision
 *   info         solid blue  - confirm restrictive (Freeze)
 *   info-soft    outline, blue icon - open a restrictive flow (Freeze wallet)
 *   success-soft outline, green text - undo a restriction (Unfreeze, Unblock)
 */
const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-subtle",
  ghost: "text-secondary hover:bg-subtle hover:text-ink",
  danger: "bg-danger text-white hover:bg-brand-dark",
  "danger-soft": "border border-line-strong bg-surface text-danger-text hover:border-danger-text/40 hover:bg-danger-bg",
  success: "bg-[#109a4a] text-white hover:bg-[#0c7f3d]",
  info: "bg-info text-white hover:bg-info-text",
  "info-soft": "border border-line-strong bg-surface text-ink hover:bg-info-bg [&_svg]:text-info-text",
  "success-soft": "border border-line-strong bg-surface text-success-text hover:border-success-text/40 hover:bg-success-bg",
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
