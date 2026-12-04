import { cn } from "@/utils/cn"

const BRAND = "/assets/brand"

const SIZES = {
  sm: "h-9",   // mobile top bar (36px)
  md: "h-12",  // sidebar header (48px)
  lg: "h-14",  // login page (56px)
}

/**
 * TizoPay logo (files in public/assets/brand).
 *   variant  "red"    - red logo always (sidebar)
 *            "white"  - on red backgrounds (login hero)
 *            "color"  - red in light mode, white in dark mode
 *   size     md | lg
 *   collapsed           only the square app icon (collapsed sidebar)
 *   showAdmin           small "Admin" label next to the logo
 */
export default function Logo({ variant = "color", size = "md", collapsed, showAdmin = false, className }) {
  if (collapsed) {
    return <img src={`${BRAND}/app-icon.svg`} alt="TizoPay" className={cn("size-10 rounded-sm", className)} />
  }

  const h = SIZES[size]
  const onDark = variant !== "color"

  return (
    <span className={cn("flex items-center gap-3", className)}>
      {variant === "white" && <img src={`${BRAND}/logo-white.svg`} alt="TizoPay" className={cn(h, "w-auto")} />}
      {variant === "red" && <img src={`${BRAND}/logo-color.svg`} alt="TizoPay" className={cn(h, "w-auto")} />}
      {variant === "color" && (
        <>
          <img src={`${BRAND}/logo-color.svg`} alt="TizoPay" className={cn("logo-light w-auto", h)} />
          <img src={`${BRAND}/logo-white.svg`} alt="TizoPay" className={cn("logo-dark w-auto", h)} />
        </>
      )}
      {showAdmin && (
        <span className={cn("rounded-pill px-2 py-0.5 text-overline uppercase", onDark ? "bg-white/12 text-white/80" : "bg-subtle text-secondary")}>
          Admin
        </span>
      )}
    </span>
  )
}
