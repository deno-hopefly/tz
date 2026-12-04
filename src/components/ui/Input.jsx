import { forwardRef } from "react"
import { cn } from "@/utils/cn"

const Input = forwardRef(function Input({ label, error, icon: Icon, right, className, ...props }, ref) {
  return (
    <label className={cn("flex flex-col gap-label", className)}>
      {label && <span className="text-body-strong">{label}</span>}
      <span
        className={cn(
          "flex h-control items-center gap-inline rounded-sm border bg-surface px-3 focus-within:border-ink",
          error ? "border-danger" : "border-line-strong",
        )}
      >
        {Icon && <Icon className="size-4 text-muted" strokeWidth={1.75} />}
        <input ref={ref} className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-muted" {...props} />
        {right}
      </span>
      {error && <span className="text-caption text-danger-text">{error}</span>}
    </label>
  )
})
export default Input
