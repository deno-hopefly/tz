import { Children, cloneElement, isValidElement, useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { useIsMobile } from "@/hooks/useMediaQuery"
import { cn } from "@/utils/cn"
import Input from "./Input"
import Button from "./Button"
import Modal from "./Modal"

/**
 * Toolbar above a table / list. Put the controls in as children, in the usual order:
 *   <FilterBar>
 *     <Input icon={Search} ... />                 search      - always visible
 *     <Select ... /> <DateRangeFilter ... />      filters     - in a bottom sheet on mobile
 *     {active && <Button variant="ghost">Clear filters</Button>}
 *     <span>12 results</span>                     meta text
 *     <Button>New ...</Button>                    actions     - stay visible
 *   </FilterBar>
 * Desktop: one wrapping row, exactly as written.
 * Mobile: search + filter icon button (dot when filters are active); filters open in a sheet.
 */
export default function FilterBar({ children, className }) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)

  if (!mobile) return <div className={cn("filterbar flex flex-wrap items-center gap-3 p-card", className)}>{children}</div>

  // mobile: meta text (e.g. "24 results") is not shown; actions with an icon become icon buttons in the search row
  const search = [], filters = [], actions = []
  let clear = null
  Children.toArray(children).forEach((c) => {
    if (!isValidElement(c)) return
    if (c.type === Input) search.push(cloneElement(c, { className: cn(c.props.className, "w-full! flex-1 min-w-0") }))
    else if (c.type === Button) {
      if (c.props.variant === "ghost") clear = c
      else if (c.props.icon) {
        const label = typeof c.props.children === "string" ? c.props.children : c.props["aria-label"]
        actions.push(cloneElement(c, {
          children: undefined, "aria-label": label, title: label,
          className: cn(c.props.className, "ml-0! size-control shrink-0 justify-center px-0!"),
        }))
      } else actions.push(cloneElement(c, { className: cn(c.props.className, "ml-0!") }))
    } else if (typeof c.type !== "string") filters.push(c)
  })

  const active = !!clear
  return (
    <div className={cn("filterbar flex flex-col gap-2 p-card", className)}>
      <div className="flex items-center gap-2">
        {search}
        {filters.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Filters"
            className={cn(
              "relative flex size-control shrink-0 items-center justify-center rounded-sm border bg-surface text-ink",
              active ? "border-ink" : "border-line-strong",
              !search.length && "w-auto gap-2 px-3 text-body",
            )}
          >
            <SlidersHorizontal className="size-4" />
            {!search.length && "Filters"}
            {active && <span className="absolute -top-1 -right-1 size-2.5 rounded-pill border-2 border-surface bg-brand" />}
          </button>
        )}
        {actions.length > 0 && <div className={cn("flex gap-2", !search.length && "ml-auto")}>{actions}</div>}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        icon={SlidersHorizontal}
        title="Filters"
        size="sm"
        footerStart={clear && cloneElement(clear, { variant: "secondary", children: "Clear all" })}
        footer={<Button onClick={() => setOpen(false)}>Show results</Button>}
      >
        <div className="flex flex-col gap-stack [&>*]:w-full [&>*>*]:w-full">{filters}</div>
      </Modal>
    </div>
  )
}
