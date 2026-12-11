import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A page for when something isn't there or went wrong: the code (404, 500)
 * large but hidden from screen readers, an `h1` saying what happened in
 * words, what to do next, and actions such as "Go home". Pass `details`
 * for a reference a person can quote to support.
 */
export const ErrorPage = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly code?: string | undefined
    readonly title: string
    readonly description?: View.Input<Msg> | undefined
    readonly actions?: View.Input<Msg> | undefined
    readonly details?: View.Input<Msg> | undefined
    readonly level?: 1 | 2 | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = options.level === 2 ? h.h2 : h.h1
  return h.section.class(cn("grid min-h-80 place-content-center justify-items-center gap-4 px-4 py-16 text-center", options.class)).children(
    options.code === undefined
      ? ""
      : h.p.class("m-0 font-mono text-6xl font-semibold tracking-tight text-brand sm:text-7xl").attr("aria-hidden", "true").children(options.code),
    heading.class("m-0 text-2xl font-semibold tracking-tight text-balance").children(options.title),
    options.description === undefined ? "" : h.p.class("m-0 max-w-md text-pretty text-muted-foreground").children(options.description),
    options.actions === undefined ? "" : h.div.class("mt-2 flex flex-wrap justify-center gap-3").children(options.actions),
    options.details === undefined ? "" : h.p.class("m-0 mt-2 font-mono text-xs text-muted-foreground").children(options.details)
  )
}
