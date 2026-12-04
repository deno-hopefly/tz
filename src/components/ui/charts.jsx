/**
 * Shared chart pieces (Recharts). Every chart in the panel uses these so
 * axis text, grid, tooltip and colors stay identical.
 * Colors are CSS variables -> charts follow light / dark mode automatically.
 */
export const CHART = {
  line: "var(--color-chart-line)",
  ink: "var(--color-ink)",
  grid: "var(--color-line)",
  surface: "var(--color-surface)",
  axis: { fontSize: 12, fill: "var(--color-muted)" },
  height: 280,
}

export const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: CHART.axis,
  tickMargin: 10,
}

export function ChartTooltip({ active, payload, label, format = (v) => v }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-sm border border-line bg-surface px-3 py-2 shadow-float">
      <p className="text-caption text-muted">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-body-strong tabular">
          <span className="size-2 rounded-pill" style={{ background: p.stroke || p.color }} />
          {format(p.value)}
        </p>
      ))}
    </div>
  )
}
