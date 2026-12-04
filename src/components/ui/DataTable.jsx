import { cn } from "@/utils/cn"
import EmptyState from "./EmptyState"

/**
 * columns: [{ key, header, align?: "right", width?, render?: (row) => node }]
 */
export default function DataTable({ columns, rows, rowKey = "id", onRowClick, empty }) {
  if (!rows.length) return <EmptyState {...empty} />
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="h-row-head bg-subtle">
            {columns.map((c) => (
              <th
                key={c.key}
                style={c.width ? { width: c.width } : undefined}
                className={cn(
                  "px-4 text-caption font-medium whitespace-nowrap text-muted first:pl-card last:pr-card",
                  c.align === "right" ? "text-right" : "text-left",
                )}
              >
                {c.header}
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
                    "px-4 text-body whitespace-nowrap first:pl-card last:pr-card",
                    c.align === "right" && "text-right tabular",
                  )}
                >
                  {c.render ? c.render(r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
