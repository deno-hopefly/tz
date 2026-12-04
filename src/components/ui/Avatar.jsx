import { cn } from "@/utils/cn"

export default function Avatar({ name, size = "sm" }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
  return (
    <span data-keep className={cn("flex shrink-0 items-center justify-center rounded-pill bg-avatar-bg font-semibold text-avatar-text", size === "sm" ? "size-8 text-caption" : size === "md" ? "size-10 text-body-strong" : "size-14 text-h3")}>
      {initials}
    </span>
  )
}
