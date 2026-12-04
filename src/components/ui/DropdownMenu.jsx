import Popover, { PopoverDivider, PopoverItem, PopoverLabel } from "./Popover"

/**
 * Action menu (profile menu, table row "⋯", bulk actions).
 * items: [{ label, icon, onClick, danger }] | { divider: true } | { heading: "..." }
 */
export default function DropdownMenu({ trigger, items, align = "right", width = "w-56" }) {
  return (
    <Popover trigger={trigger} align={align} width={width}>
      {({ close }) =>
        items.map((it, i) =>
          it.divider ? (
            <PopoverDivider key={i} />
          ) : it.heading ? (
            <PopoverLabel key={i}>{it.heading}</PopoverLabel>
          ) : (
            <PopoverItem
              key={it.label}
              icon={it.icon}
              danger={it.danger}
              onClick={(e) => { e.stopPropagation(); it.onClick?.(); close() }}
            >
              {it.label}
            </PopoverItem>
          ),
        )
      }
    </Popover>
  )
}
