import { Check, ChevronDown } from "lucide-react"
import Popover, { PopoverItem } from "./Popover"
import { cn } from "@/utils/cn"

/**
 * Custom select - same panel as DropdownMenu.
 * options: [{ value, label, count? }]  (count shows on the right in the list)
 */
export default function Select({ value, onChange, options, label, placeholder = "Select", className, size = "md" }) {
  const current = options.find((o) => o.value === value)
  return (
    <div className={cn("flex flex-col gap-label", className)}>
      {label && <span className="text-body-strong">{label}</span>}
      <Popover
        className="w-full"
        trigger={({ open, toggle }) => (
          <button
            type="button"
            onClick={toggle}
            className={cn(
              "flex w-full items-center justify-between gap-inline rounded-sm border bg-surface px-3 text-body whitespace-nowrap transition-colors",
              size === "sm" ? "h-control-sm" : "h-control",
              open ? "border-ink" : "border-line-strong hover:border-muted",
            )}
          >
            <span className={current ? "text-ink" : "text-muted"}>{current?.label || placeholder}</span>
            <ChevronDown className={cn("size-4 text-muted transition-transform", open && "rotate-180")} />
          </button>
        )}
        matchWidth
        width="w-max"
      >
        {({ close }) =>
          options.map((o) => (
            <PopoverItem
              key={o.value}
              selected={o.value === value}
              right={
                <span className="flex items-center gap-2">
                  {o.count !== undefined && <span className="text-caption text-muted tabular">{o.count}</span>}
                  <Check className={cn("size-4 text-ink", o.value !== value && "invisible")} />
                </span>
              }
              onClick={() => { onChange?.(o.value); close() }}
            >
              {o.label}
            </PopoverItem>
          ))
        }
      </Popover>
    </div>
  )
}
