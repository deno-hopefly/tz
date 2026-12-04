import { useRouteError } from "react-router-dom"
import { AlertTriangle, RefreshCw } from "lucide-react"
import Button from "@/components/ui/Button"
import { ENV } from "@/config/env.config"

/** Shown instead of a blank / red screen when a page crashes. */
export default function RouteErrorPage() {
  const error = useRouteError()
  return (
    <div className="flex min-h-[60dvh] items-center justify-center p-page">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <span className="mb-2 flex size-12 items-center justify-center rounded-pill bg-danger-bg text-danger-text">
          <AlertTriangle className="size-6" strokeWidth={1.75} />
        </span>
        <h2>Something went wrong</h2>
        <p className="text-body text-secondary">This page couldn't load. Reloading usually fixes it.</p>
        {ENV.MODE === "development" && error?.message && (
          <code className="w-full rounded-sm bg-subtle px-3 py-2 text-left font-mono text-caption text-danger-text">{error.message}</code>
        )}
        <Button icon={RefreshCw} className="mt-2" onClick={() => window.location.reload()}>Reload page</Button>
      </div>
    </div>
  )
}
