import { useState } from "react"
import { FileImage, RotateCw, ZoomIn } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import { cn } from "@/utils/cn"

export function DocPlaceholder({ label, large, rotate = 0 }) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-line-strong bg-subtle text-muted",
      large ? "h-[60dvh]" : "aspect-4/3",
    )}>
      <FileImage className={cn("transition-transform", large ? "size-12" : "size-8")} style={{ transform: `rotate(${rotate}deg)` }} strokeWidth={1.5} />
      <span className="text-caption">{label}</span>
    </div>
  )
}

/** Thumbnails of KYC documents + full-size preview (zoom / rotate). */
export default function KycDocuments({ documents, docType, owner, columns = 3 }) {
  const [preview, setPreview] = useState(null)
  const [rotate, setRotate] = useState(0)

  return (
    <>
      <div className={cn("grid gap-4", columns === 3 ? "sm:grid-cols-3" : "grid-cols-1")}>
        {documents.map((d) => (
          <button key={d} onClick={() => { setRotate(0); setPreview(d) }} className="group flex flex-col gap-2 text-left">
            <span className="relative block">
              <DocPlaceholder label={d} />
              <span className="absolute inset-0 flex items-center justify-center rounded-sm bg-overlay opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn className="size-6 text-white" />
              </span>
            </span>
            <span className="text-body-strong">{d}</span>
          </button>
        ))}
      </div>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        size="xl"
        title={preview}
        subtitle={`${docType} · ${owner}`}
        footer={<Button variant="secondary" icon={RotateCw} onClick={() => setRotate((r) => r + 90)}>Rotate</Button>}
      >
        <DocPlaceholder label={`${preview} (full size)`} large rotate={rotate} />
      </Modal>
    </>
  )
}
