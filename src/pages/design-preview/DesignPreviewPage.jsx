// Step 1 check page: shows every token from styles/tokens.css.
// Will move to /ui-kit route in Step 2.

const TYPE_SCALE = [
  { cls: "text-display", label: "Display", spec: "28 / 36 · 600", sample: "$2,458,120.00" },
  { cls: "text-h1", label: "H1 - Page title", spec: "22 / 30 · 600", sample: "User Management" },
  { cls: "text-h2", label: "H2 - Card / modal title", spec: "18 / 26 · 600", sample: "Recent Transactions" },
  { cls: "text-h3", label: "H3 - Sub-section", spec: "15 / 22 · 600", sample: "Payment Controls" },
  { cls: "text-body", label: "Body", spec: "14 / 20 · 400", sample: "Allow purchases on websites and mobile apps." },
  { cls: "text-body-strong", label: "Body strong", spec: "14 / 20 · 500", sample: "Alex Morgan" },
  { cls: "text-caption", label: "Caption", spec: "12 / 16 · 400", sample: "02 Dec 2026, 10:42 · TXN-88231" },
  { cls: "text-overline uppercase", label: "Overline", spec: "11 / 16 · 500 · caps", sample: "Finance" },
]

const COLOR_GROUPS = [
  {
    title: "Brand",
    items: [
      ["bg-brand", "brand", "#AA0B1D"],
      ["bg-brand-dark", "brand-dark", "#701127"],
      ["bg-gold", "gold", "#D8B646"],
      ["bg-cream", "cream", "#FFF5DF"],
    ],
  },
  {
    title: "Surface & text",
    items: [
      ["bg-page", "page", "#F7F6F4"],
      ["bg-surface", "surface", "#FFFFFF"],
      ["bg-subtle", "subtle", "#F3F0EC"],
      ["bg-line", "line", "#ECE8E1"],
      ["bg-ink", "ink", "#1A1A1A"],
      ["bg-secondary", "secondary", "#474747"],
      ["bg-muted", "muted", "#858585"],
    ],
  },
]

const STATUSES = [
  ["bg-success-bg text-success-text", "bg-success", "Approved"],
  ["bg-warning-bg text-warning-text", "bg-warning", "Pending"],
  ["bg-danger-bg text-danger-text", "bg-danger", "Rejected"],
  ["bg-info-bg text-info-text", "bg-info", "Frozen"],
  ["bg-neutral-bg text-neutral-text", "bg-muted", "Cancelled"],
]

const SPACING = [
  ["p-1", "4"], ["p-2", "8"], ["p-3", "12"], ["p-4", "16"],
  ["p-5", "20"], ["p-6", "24"], ["p-8", "32"], ["p-10", "40"], ["p-12", "48"],
]

function Section({ title, subtitle, children }) {
  return (
    <section className="rounded-card border border-line bg-surface p-card">
      <div className="mb-stack">
        <h2>{title}</h2>
        {subtitle && <p className="text-caption text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

export default function DesignPreviewPage() {
  return (
    <div className="flex flex-col gap-section">
      <header>
        <h1>TizoPay Admin · Design Tokens</h1>
        <p className="text-body text-secondary">
          Step 1 preview. Every page uses only these values (see DESIGN_SYSTEM.md).
        </p>
      </header>

      <Section title="Typography" subtitle="Inter · only 8 styles · weights 400 / 500 / 600">
        <div className="divide-y divide-line">
          {TYPE_SCALE.map((t) => (
            <div key={t.cls} className="grid grid-cols-[220px_1fr] items-center gap-4 py-3">
              <div>
                <p className="text-body-strong">{t.label}</p>
                <p className="text-caption text-muted">
                  <code className="font-mono">{t.cls.split(" ")[0]}</code> · {t.spec}
                </p>
              </div>
              <p className={`${t.cls} tabular`}>{t.sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Colors" subtitle="From Figma Mode 1.tokens.json">
        <div className="flex flex-col gap-stack">
          {COLOR_GROUPS.map((g) => (
            <div key={g.title}>
              <p className="mb-2 text-overline uppercase text-muted">{g.title}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {g.items.map(([cls, name, hex]) => (
                  <div key={name} className="overflow-hidden rounded-sm border border-line">
                    <div className={`${cls} h-16`} />
                    <div className="p-2">
                      <p className="text-body-strong">{name}</p>
                      <p className="text-caption text-muted">{hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Status badges" subtitle="Same mapping everywhere">
        <div className="flex flex-wrap gap-inline">
          {STATUSES.map(([cls, dot, label]) => (
            <span
              key={label}
              className={`${cls} inline-flex h-badge items-center gap-1.5 rounded-pill px-2.5 text-caption font-medium`}
            >
              <span className={`${dot} size-1.5 rounded-pill`} />
              {label}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Buttons (preview)" subtitle="Height 40 · one primary per screen · real component in Step 2">
        <div className="flex flex-wrap items-center gap-inline">
          <button className="h-control rounded-pill bg-ink px-5 text-body-strong text-white hover:bg-ink-2">Primary</button>
          <button className="h-control rounded-pill border border-line-strong bg-surface px-5 text-body-strong hover:bg-subtle">Secondary</button>
          <button className="h-control rounded-pill px-5 text-body-strong hover:bg-subtle">Ghost</button>
          <button className="h-control rounded-pill bg-danger px-5 text-body-strong text-white">Reject</button>
          <button className="h-control-sm rounded-sm border border-line-strong bg-surface px-3 text-body-strong">Small</button>
        </div>
      </Section>

      <Section title="Spacing" subtitle="4px grid · page 24 · card 20 · section gap 24 · field gap 16">
        <div className="flex flex-wrap items-end gap-4">
          {SPACING.map(([cls, px]) => (
            <div key={cls} className="flex flex-col items-center gap-1">
              <div className={`${cls} rounded-sm bg-cream`}>
                <div className="size-1 bg-brand" />
              </div>
              <span className="text-caption text-muted">{px}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Sizes & radius">
        <div className="grid gap-3 text-body sm:grid-cols-2">
          {[
            ["Header", "64"], ["Sidebar", "260 / 72"], ["Button / Input", "40"], ["Small control", "32"],
            ["Table row", "52"], ["Table header", "44"], ["Radius sm / card / pill", "8 / 12 / full"], ["Form max width", "880"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between rounded-sm bg-subtle px-4 py-3">
              <span className="text-secondary">{k}</span>
              <span className="text-body-strong tabular">{v}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
