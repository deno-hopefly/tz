import { ChevronRight } from "lucide-react"
import { cn } from "@/utils/cn"
import { useIsMobile } from "@/hooks/useMediaQuery"
import EmptyState from "./EmptyState"

/**
 * columns: [{ key, header, align?: "right", width?, render?: (row) => node, mobile?: false }]
 * Desktop: table. Mobile: one small card per row, outside the section box -
 *   with onRowClick: title (first column) + amount (right-aligned column) + status, tap opens the details sheet
 *   without: title + row menu + label / value grid.
 *   mobile: false hides a column on the card. mobileRender: (row) => node - shorter cell for the small card.
 */
export default function DataTable({ columns, rows, rowKey = "id", onRowClick, empty }) {
  const mobile = useIsMobile()
  // no rows: mobile -> its own card outside the filter box, desktop -> centred in the space left in the section
  if (!rows.length)
    return mobile ? (
      <div className="dt-mobile"><div className="rounded-card border border-line bg-surface"><EmptyState {...empty} /></div></div>
    ) : (
      <div className="dt-desktop flex flex-col justify-center"><EmptyState {...empty} /></div>
    )
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key])
  const mcell = (c, r) => (c.mobileRender ? c.mobileRender(r) : cell(c, r)) // compact mobile card: just the key value

  if (mobile) {
    const [main, ...rest] = columns
    const menu = rest.filter((c) => !c.header && c.mobile !== false)
    const fields = rest.filter((c) => c.header && c.mobile !== false)

    // Rows that open a details sheet: small card = title + the key number + status. Everything else is in the sheet.
    if (onRowClick) {
      const money = fields.filter((c) => c.align === "right")
      const amount = money.find((c) => /amount|balance|total|price|value/i.test(String(c.header))) || money[money.length - 1]
      const status = fields.find((c) => c.key === "status") || fields.find((c) => /status|severity/i.test(String(c.header)))
      return (
        <div className="dt-mobile flex flex-col gap-2.5">
          {rows.map((r) => (
            <button
              key={r[rowKey]}
              type="button"
              onClick={() => onRowClick(r)}
              className="flex w-full items-center gap-3 rounded-card border border-line bg-surface px-3.5 py-3 text-left transition-colors active:bg-subtle"
            >
              <div className="data-cell min-w-[45%] flex-1 [&_*]:truncate">{mcell(main, r)}</div>
              {(amount || status) && (
                <div className="data-cell flex min-w-0 shrink flex-col items-end gap-1 text-right [&_*]:max-w-full [&_*]:truncate">
                  {amount && <div className="tabular [&>*>*:not(:first-child)]:hidden">{mcell(amount, r)}</div>}
                  {status && status !== amount && <div className="[&>*>*:not(:first-child)]:hidden">{mcell(status, r)}</div>}
                </div>
              )}
              <ChevronRight className="size-4 shrink-0 text-muted" />
            </button>
          ))}
        </div>
      )
    }

    const money2 = fields.filter((c) => c.align === "right")
    const headAmount = money2.find((c) => /amount|balance|total|price|value/i.test(String(c.header))) || money2[money2.length - 1]
    const headStatus = fields.find((c) => c.key === "status") || fields.find((c) => /status|severity/i.test(String(c.header)))
    const rest2 = fields.filter((c) => c !== headAmount && c !== headStatus)
    return (
      <div className="dt-mobile flex flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r[rowKey]} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
            {/* head: title + amount / status on the right; a small "..." menu (column with width) stays top-right */}
            <div className="flex min-w-0 items-start gap-3">
              <div className="data-cell min-w-0 flex-1 text-body [&_*]:whitespace-normal">{mcell(main, r)}</div>
              {(headAmount || headStatus) && (
                <div className="data-cell flex shrink-0 flex-col items-end gap-1 text-right [&>*>*>*:not(:first-child)]:hidden">
                  {headAmount && <div className="tabular">{mcell(headAmount, r)}</div>}
                  {headStatus && headStatus !== headAmount && <div>{mcell(headStatus, r)}</div>}
                </div>
              )}
              {menu.filter((c) => c.width).map((c) => <div key={c.key} className="-my-1 -mr-2 shrink-0">{cell(c, r)}</div>)}
            </div>
            {rest2.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-sm bg-subtle/60 p-3">
                {rest2.map((c) => (
                  <div key={c.key} className={cn("flex min-w-0 flex-col gap-0.5", /complaint|description|subject|reason|note|message|details|activity/i.test(String(c.header)) && "col-span-2")}>
                    <dt className="truncate text-caption text-muted">{c.header}</dt>
                    <dd className={cn("data-cell min-w-0 break-words text-body [&_*]:whitespace-normal", /date|raised|created|requested|reported|joined|last/i.test(String(c.header)) && "[&_*]:whitespace-nowrap!")}>{cell(c, r)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {/* action buttons (no width = real buttons, not a menu): full-width row at the bottom */}
            {menu.some((c) => !c.width) && (
              <div className="flex gap-2 [&_button]:flex-1 [&_button]:justify-center [&>*]:flex [&>*]:flex-1 [&>*]:gap-2 [&_*:has(>button)]:flex [&_*:has(>button)]:w-full [&_*:has(>button)]:gap-2">
                {menu.filter((c) => !c.width).map((c) => <div key={c.key}>{cell(c, r)}</div>)}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="dt-desktop overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="h-row-head bg-subtle">
            {columns.map((c) => (
              <th
                key={c.key}
                style={c.width ? { width: c.width } : undefined}
                className={cn(
                  "px-4 text-overline font-medium tracking-wide whitespace-nowrap text-muted uppercase first:pl-card last:pr-card",
                  c.align === "right" || !c.header ? "text-right" : "text-left",
                )}
              >
                {c.header || "Action"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r[rowKey]}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={cn("h-row border-t border-line", onRowClick && "cursor-pointer hover:bg-page")}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "data-cell px-4 text-body whitespace-nowrap first:pl-card last:pr-card",
                    c.align === "right" && "text-right tabular",
                    !c.header && "text-right",
                  )}
                >
                  {cell(c, r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
