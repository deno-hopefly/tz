import { Moon, Sun } from "lucide-react"
import { useUIStore } from "@/store/ui.store"
import { cn } from "@/utils/cn"

/** Light / dark switch. Same look as the header button. */
export default function ThemeToggle({ className }) {
  const { theme, toggleTheme } = useUIStore()
  const dark = theme === "dark"
  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={dark ? "Light mode" : "Dark mode"}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn("flex size-control items-center justify-center rounded-pill text-secondary transition-colors hover:bg-subtle hover:text-ink", className)}
    >
      {dark ? <Sun className="size-5" strokeWidth={1.75} /> : <Moon className="size-5" strokeWidth={1.75} />}
    </button>
  )
}
