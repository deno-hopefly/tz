import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ArrowDown, ArrowUp, ChevronDown, FileText, HelpCircle, Image, ImagePlus, LayoutTemplate, Pencil, Plus, Trash2, Upload } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Textarea from "@/components/ui/Textarea"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import Switch from "@/components/ui/Switch"
import StatusBadge from "@/components/ui/StatusBadge"
import Modal from "@/components/ui/Modal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { BANNER_PLACES, BANNER_THEMES, FAQ_CATEGORIES } from "@/data/cms.mock"
import { DEEP_LINKS } from "@/data/notifications.mock"
import { useCmsStore } from "@/store/cms.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import { useIsMobile } from "@/hooks/useMediaQuery"
import FilterBar from "@/components/ui/FilterBar"

const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "No end")
const toInput = (iso) => (iso ? iso.slice(0, 10) : "")
const bannerStatus = (b) => {
  const now = Date.now()
  if (!b.enabled) return "Draft"
  if (new Date(b.startAt) > now) return "Scheduled"
  if (b.endAt && new Date(b.endAt) < now) return "Ended"
  return "Live"
}

/* ---------------- Banners ---------------- */

function BannerArt({ b, className, small }) {
  return (
    <div className={cn("relative flex aspect-8/5 flex-col justify-end overflow-hidden rounded-sm bg-linear-to-br p-4", BANNER_THEMES[b.theme], b.theme === "Gold" ? "text-ink" : "text-white", className)}>
      {b.image && <img src={b.image} alt="" className="absolute inset-0 size-full object-cover" />}
      <div className="relative">
        <p className={small ? "text-body-strong" : "text-h3"}>{b.title || "Banner title"}</p>
        <p className="text-caption opacity-80">{b.subtitle || "Short line under the title"}</p>
      </div>
    </div>
  )
}

function BannerModal({ banner, onClose }) {
  const save = useCmsStore((s) => s.saveBanner)
  const [b, setB] = useState(banner || { id: `bn-${Date.now() % 100000}`, title: "", subtitle: "", place: "Home carousel", theme: "Red", link: "home", image: null, startAt: new Date().toISOString(), endAt: null, enabled: true, clicks: 0, views: 0 })
  const set = (k) => (v) => setB((x) => ({ ...x, [k]: v }))
  const errEnd = b.endAt && new Date(b.endAt) <= new Date(b.startAt) ? "Must be after the start" : null
  const valid = b.title.trim() && !errEnd

  const pick = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 1024 * 1024) return toast.error("Image too large", "Max 1 MB. Use 1200 × 750 px.")
    set("image")(URL.createObjectURL(f)) // TODO: upload to storage, save URL
  }

  return (
    <Modal open onClose={onClose} size="lg" icon={LayoutTemplate} title={banner ? "Edit banner" : "New banner"}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={() => { save({ ...b, title: b.title.trim() }); toast.success(banner ? "Banner saved" : "Banner added", b.title); onClose() }}>Save</Button></>}>
      <div className="grid gap-section md:grid-cols-2">
        <div className="flex flex-col gap-stack">
          <Input label="Title" placeholder="e.g. Get 5% cashback on travel" value={b.title} onChange={(e) => set("title")(e.target.value.slice(0, 40))} />
          <Input label="Subtitle" placeholder="Short line under the title" value={b.subtitle} onChange={(e) => set("subtitle")(e.target.value.slice(0, 60))} />
          <div className="grid grid-cols-2 gap-stack">
            <Select label="Where" className="w-full" value={b.place} onChange={set("place")} options={BANNER_PLACES.map((p) => ({ value: p, label: p }))} />
            <Select label="Opens" className="w-full" value={b.link} onChange={set("link")} options={DEEP_LINKS} />
          </div>
          <div className="grid grid-cols-2 gap-stack">
            <Input label="Starts" type="date" value={toInput(b.startAt)} onChange={(e) => set("startAt")(new Date(e.target.value).toISOString())} />
            <Input label="Ends" type="date" value={toInput(b.endAt)} onChange={(e) => set("endAt")(e.target.value ? new Date(e.target.value).toISOString() : null)} error={errEnd} />
          </div>
        </div>
        <div className="flex flex-col gap-stack">
          <span className="text-body-strong">Preview</span>
          <BannerArt b={b} />
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(BANNER_THEMES).map((t) => (
              <button key={t} type="button" onClick={() => set("theme")(t)} aria-label={t}
                className={cn("size-8 rounded-pill bg-linear-to-br", BANNER_THEMES[t], b.theme === t && "ring-2 ring-ink ring-offset-2 ring-offset-surface")} />
            ))}
            <label className="ml-auto flex h-control-sm cursor-pointer items-center gap-2 rounded-sm border border-line px-3 text-body hover:border-ink">
              <Upload className="size-4" /> {b.image ? "Change image" : "Upload image"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={pick} />
            </label>
            {b.image && <Button variant="ghost" size="sm" onClick={() => set("image")(null)}>Remove</Button>}
          </div>
          <p className="text-caption text-muted">1200 × 750 px, PNG / JPG / WebP, max 1 MB. Without an image the colour theme is used.</p>
        </div>
      </div>
    </Modal>
  )
}

function Banners() {
  const banners = useCmsStore((s) => s.banners)
  const { saveBanner, moveBanner, removeBanner } = useCmsStore()
  const [place, setPlace] = useState(BANNER_PLACES[0])
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const list = banners.filter((b) => b.place === place)
  const mobile = useIsMobile()

  return (
    <>
      <FilterBar>
        <Select value={place} onChange={setPlace} options={BANNER_PLACES.map((p) => ({ value: p, label: p, count: banners.filter((b) => b.place === p).length }))} />
        <span className="text-caption text-muted">Shown in this order in the app</span>
        <Button icon={ImagePlus} className="ml-auto" onClick={() => setEdit("new")}>New banner</Button>
      </FilterBar>
      <div className="dt-mobile flex flex-col max-md:gap-2.5 md:divide-y md:divide-line md:border-t md:border-line">
        {list.length === 0 && <p className="px-card py-8 text-center text-body text-muted">No banners here yet.</p>}
        {list.map((b, i) => {
          const st = bannerStatus(b)
          return (
            mobile ? (
              // mobile: banner art on top, details, then one row of controls
              <div key={b.id} className="flex flex-col gap-3 max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface p-3.5">
                <BannerArt b={b} small className="aspect-auto h-24 w-full p-4" />
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-body-strong">{b.title}</span>
                    <span className="block text-caption text-muted">{day(b.startAt)} – {day(b.endAt)} · opens {DEEP_LINKS.find((d) => d.value === b.link)?.label}</span>
                  </span>
                  <StatusBadge status={st} />
                </div>
                {b.views > 0 && (
                  <dl className="grid grid-cols-3 gap-2 rounded-sm bg-subtle/60 p-3 text-caption">
                    <div><dt className="text-muted">Views</dt><dd className="text-body tabular">{formatNumber(b.views)}</dd></div>
                    <div><dt className="text-muted">Taps</dt><dd className="text-body tabular">{formatNumber(b.clicks)}</dd></div>
                    <div className="text-right"><dt className="text-muted">CTR</dt><dd className="text-body tabular">{((b.clicks / b.views) * 100).toFixed(1)}%</dd></div>
                  </dl>
                )}
                <div className="flex items-center gap-2 border-t border-line pt-3">
                  <Switch checked={b.enabled} label={`${b.title} on`} onChange={(on) => { saveBanner({ ...b, enabled: on }); toast.success(on ? "Banner on" : "Banner off", b.title) }} />
                  <span className="flex-1" />
                  <Button variant="ghost" size="icon" className="size-control-sm" disabled={i === 0} onClick={() => moveBanner(b.id, -1)} aria-label="Move up"><ArrowUp className="size-4" /></Button>
                  <Button variant="ghost" size="icon" className="size-control-sm" disabled={i === list.length - 1} onClick={() => moveBanner(b.id, 1)} aria-label="Move down"><ArrowDown className="size-4" /></Button>
                  <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Delete" onClick={() => setDel(b)}><Trash2 className="size-4" /></Button>
                  <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(b)}>Edit</Button>
                </div>
              </div>
            ) :
            <div key={b.id} className="flex flex-wrap items-center gap-4 px-card py-3">
              <div className="flex flex-col">
                <Button variant="ghost" size="icon" className="size-7" disabled={i === 0} onClick={() => moveBanner(b.id, -1)} aria-label="Move up"><ArrowUp className="size-3.5" /></Button>
                <Button variant="ghost" size="icon" className="size-7" disabled={i === list.length - 1} onClick={() => moveBanner(b.id, 1)} aria-label="Move down"><ArrowDown className="size-3.5" /></Button>
              </div>
              <BannerArt b={b} small className="w-40 shrink-0 p-3" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-body-strong">{b.title} <StatusBadge status={st} /></p>
                <p className="text-caption text-muted">{day(b.startAt)} – {day(b.endAt)} · opens {DEEP_LINKS.find((d) => d.value === b.link)?.label}</p>
                {b.views > 0 && <p className="text-caption text-muted tabular">{formatNumber(b.views)} views · {formatNumber(b.clicks)} taps · {((b.clicks / b.views) * 100).toFixed(1)}% CTR</p>}
              </div>
              <Switch checked={b.enabled} label={`${b.title} on`} onChange={(on) => { saveBanner({ ...b, enabled: on }); toast.success(on ? "Banner on" : "Banner off", b.title) }} />
              <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(b)}>Edit</Button>
              <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Delete" onClick={() => setDel(b)}><Trash2 className="size-4" /></Button>
            </div>
          )
        })}
      </div>
      {edit && <BannerModal banner={edit === "new" ? { ...{ id: `bn-${Date.now() % 100000}`, title: "", subtitle: "", place, theme: "Red", link: "home", image: null, startAt: new Date().toISOString(), endAt: null, enabled: true, clicks: 0, views: 0 } } : edit} onClose={() => setEdit(null)} />}
      <ConfirmModal open={!!del} onClose={() => setDel(null)} icon={Trash2} title="Delete this banner?" description={del?.title} confirmLabel="Delete"
        onConfirm={async () => { removeBanner(del.id); toast.success("Banner deleted", del.title) }} />
    </>
  )
}

/* ---------------- Pages ---------------- */

function PageEditor({ page, onClose }) {
  const savePage = useCmsStore((s) => s.savePage)
  const me = useAuthStore((s) => s.user?.name)
  const [body, setBody] = useState(page.body)
  const [publish, setPublish] = useState(false)
  const dirty = body !== page.body

  const save = (status) => {
    savePage({ ...page, body, status, version: status === "Published" ? page.version + 1 : page.version, updatedAt: new Date().toISOString(), updatedBy: me })
    toast.success(status === "Published" ? `Published v${page.version + 1}` : "Draft saved", page.title)
    onClose()
  }

  return (
    <>
      <Modal open onClose={onClose} size="xl" icon={FileText} title={page.title} subtitle={`${page.slug} · v${page.version} · ${page.status}`}
        footerStart={<span className="text-caption text-muted">Supports Markdown: ## heading, **bold**, - list</span>}
        footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="secondary" disabled={!dirty} onClick={() => save("Draft")}>Save draft</Button><Button disabled={!dirty && page.status === "Published"} onClick={() => setPublish(true)}>Publish</Button></>}>
        <div className="grid gap-section lg:grid-cols-2">
          <Textarea rows={18} placeholder={"## Section title\nWrite the page content here (Markdown supported)…"} value={body} onChange={(e) => setBody(e.target.value)} className="font-mono" />
          <div className="max-h-96 overflow-y-auto rounded-sm border border-line p-4 lg:max-h-none">
            {body.split("\n").map((line, i) =>
              line.startsWith("## ") ? <h3 key={i} className="mt-3 first:mt-0">{line.slice(3)}</h3>
              : line.startsWith("- ") ? <p key={i} className="pl-4 text-body text-secondary">• {line.slice(2)}</p>
              : line.trim() ? <p key={i} className="text-body text-secondary">{line}</p> : <div key={i} className="h-2" />)}
          </div>
        </div>
      </Modal>
      <ConfirmModal open={publish} onClose={() => setPublish(false)} tone="info" icon={FileText}
        title={`Publish ${page.title} v${page.version + 1}?`}
        description="The new version is live in the app right away."
        impact={page.reaccept ? ["All users must accept the new version on next login", "Previous versions stay archived for compliance"] : ["Users see the new text immediately"]}
        reasons={[{ value: "Legal update", label: "Legal / regulator update" }, { value: "New product", label: "New product or fee" }, { value: "Fix", label: "Typo or wording fix" }]}
        confirmLabel="Publish"
        onConfirm={async () => save("Published")} />
    </>
  )
}

function Pages() {
  const pages = useCmsStore((s) => s.pages)
  const [edit, setEdit] = useState(null)
  return (
    <>
      <div className="dt-mobile flex flex-col max-md:gap-2.5 md:divide-y md:divide-line">
        {pages.map((p) => (
          <div key={p.id} className="flex items-start gap-3 px-card py-3 max-md:p-3.5 max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface md:items-center md:gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><FileText className="size-5" strokeWidth={1.75} /></span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 text-body-strong">{p.title} <StatusBadge status={p.status} /></span>
              <span className="block text-caption text-muted max-md:mt-0.5"><span className="font-mono">{p.slug}</span> · v{p.version}<span className="max-md:hidden"> · updated {formatDate(p.updatedAt)} by {p.updatedBy}{p.reaccept && " · users re-accept on change"}</span></span>
              <span className="block text-caption text-muted md:hidden">Updated {formatDate(p.updatedAt).split(",")[0]} · {p.updatedBy}</span>
            </span>
            <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(p)}>Edit</Button>
          </div>
        ))}
      </div>
      {edit && <PageEditor page={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

/* ---------------- FAQs ---------------- */

function FaqModal({ faq, onClose }) {
  const saveFaq = useCmsStore((s) => s.saveFaq)
  const [f, setF] = useState(faq)
  const valid = f.q.trim().length > 5 && f.a.trim().length > 10
  return (
    <Modal open onClose={onClose} size="md" icon={HelpCircle} title={faq.q ? "Edit question" : "New question"}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={() => { saveFaq({ ...f, q: f.q.trim(), a: f.a.trim() }); toast.success("FAQ saved"); onClose() }}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Select label="Category" className="w-full" value={f.category} onChange={(v) => setF({ ...f, category: v })} options={FAQ_CATEGORIES.map((c) => ({ value: c, label: c }))} />
        <Input label="Question" placeholder="e.g. How long does a withdrawal take?" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        <Textarea label="Answer" rows={5} placeholder="Write a short, clear answer for users…" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
      </div>
    </Modal>
  )
}

function Faqs() {
  const faqs = useCmsStore((s) => s.faqs)
  const { saveFaq, moveFaq, removeFaq } = useCmsStore()
  const [cat, setCat] = useState("all")
  const [openId, setOpenId] = useState(null)
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const list = faqs.filter((f) => cat === "all" || f.category === cat)
  useEffect(() => { setOpenId(null) }, [cat])

  return (
    <>
      <FilterBar>
        <Select value={cat} onChange={setCat} options={[{ value: "all", label: "All categories", count: faqs.length }, ...FAQ_CATEGORIES.map((c) => ({ value: c, label: c, count: faqs.filter((f) => f.category === c).length }))]} />
        <Button icon={Plus} className="ml-auto" onClick={() => setEdit({ id: `f-${Date.now() % 100000}`, category: cat === "all" ? FAQ_CATEGORIES[0] : cat, q: "", a: "", enabled: true, helpful: null })}>New question</Button>
      </FilterBar>
      <div className="dt-mobile flex flex-col max-md:gap-2.5 md:divide-y md:divide-line md:border-t md:border-line">
        {list.map((f, i) => {
          const open = openId === f.id
          return (
            <div key={f.id} className="flex flex-col max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface">
              <div className="flex flex-wrap items-center gap-3 px-card py-3 max-md:gap-x-1 max-md:px-3.5">
                <button onClick={() => setOpenId(open ? null : f.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left max-md:basis-full max-md:pb-1">
                  <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", !open && "-rotate-90")} />
                  <span className="min-w-0">
                    <span className={cn("block text-body-strong", !f.enabled && "text-muted")}>{f.q}</span>
                    <span className="block text-caption text-muted">{f.category}{f.helpful != null && ` · ${f.helpful}% found it helpful`}</span>
                  </span>
                </button>
                {cat !== "all" && (
                  <span className="flex">
                    <Button variant="ghost" size="icon" className="size-7" disabled={i === 0} onClick={() => moveFaq(f.id, -1)} aria-label="Move up"><ArrowUp className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="size-7" disabled={i === list.length - 1} onClick={() => moveFaq(f.id, 1)} aria-label="Move down"><ArrowDown className="size-3.5" /></Button>
                  </span>
                )}
                <span className="flex-1 md:hidden" />
                <Switch checked={f.enabled} label="Show in app" onChange={(on) => { saveFaq({ ...f, enabled: on }); toast.success(on ? "Shown in app" : "Hidden from app") }} />
                <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Edit" onClick={() => setEdit(f)}><Pencil className="size-4" /></Button>
                <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Delete" onClick={() => setDel(f)}><Trash2 className="size-4" /></Button>
              </div>
              {open && <p className="px-card pb-4 pl-14 text-body text-secondary max-md:border-t max-md:border-line max-md:px-3.5 max-md:pt-3">{f.a}</p>}
            </div>
          )
        })}
      </div>
      {cat === "all" && <p className="border-t border-line px-card py-3 text-caption text-muted max-md:border-0 max-md:px-0">Pick a category to change the order.</p>}
      {edit && <FaqModal faq={edit} onClose={() => setEdit(null)} />}
      <ConfirmModal open={!!del} onClose={() => setDel(null)} icon={Trash2} title="Delete this question?" description={del?.q} confirmLabel="Delete"
        onConfirm={async () => { removeFaq(del.id); toast.success("Question deleted") }} />
    </>
  )
}

export default function CmsPage() {
  const banners = useCmsStore((s) => s.banners)
  const pages = useCmsStore((s) => s.pages)
  const faqs = useCmsStore((s) => s.faqs)
  const [params, setParams] = useSearchParams()
  const tab = ["pages", "faqs"].includes(params.get("tab")) ? params.get("tab") : "banners"

  return (
    <>
      <PageHeader title="CMS" />
      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "banners" ? {} : { tab: v }, { replace: true })}
          items={[
            { value: "banners", label: "Banners", count: banners.filter((b) => bannerStatus(b) === "Live").length },
            { value: "pages", label: "Pages", count: pages.length },
            { value: "faqs", label: "FAQs", count: faqs.length },
          ]} />
        {tab === "banners" ? <Banners /> : tab === "pages" ? <Pages /> : <Faqs />}
      </Card>
      <p className="flex items-start gap-2 rounded-sm border border-line bg-surface px-3.5 py-3 text-caption leading-relaxed text-muted"><Image className="mt-0.5 size-3.5 shrink-0" /> Changes show in the app within a minute (app cache).</p>
    </>
  )
}
