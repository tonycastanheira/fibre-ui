import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * The top of a page: where you are (`breadcrumbs`, such as effectcn's
 * `breadcrumb`), the page's `<h1>`, a line about it, facts such as a status
 * (`meta`), and the page's main actions on the right, under the title on a
 * narrow screen. Pass `level: 2` for a header inside a page.
 */
export const PageHeader = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The page's heading. */
    readonly title: string
    /** A line under the heading about the page. */
    readonly description?: View.Input<Msg> | undefined
    /** Shown above the heading, such as a `breadcrumb` navigation. */
    readonly breadcrumbs?: View.Input<Msg> | undefined
    /** Facts about the page in a row under the description, such as a status and a due date. */
    readonly meta?: View.Input<Msg> | undefined
    /** The page's main buttons or links, on the right, or under the title when there isn't room. */
    readonly actions?: View.Input<Msg> | undefined
    /** `1` (the default) makes the heading an `h1`; `2` an `h2`, for a header inside a page. */
    readonly level?: 1 | 2 | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = (options.level ?? 1) === 1 ? h.h1 : h.h2
  return h.header.class(cn("grid gap-3", options.class)).children(
    options.breadcrumbs ?? "",
    h.div.class("flex flex-wrap items-start justify-between gap-x-6 gap-y-3").children(
      h.div.class("grid min-w-0 gap-1.5").children(
        heading.class("m-0 text-2xl font-semibold tracking-tight text-balance").children(options.title),
        options.description === undefined
          ? ""
          : h.p.class("m-0 max-w-2xl text-sm text-pretty text-muted-foreground").children(options.description),
        options.meta === undefined
          ? ""
          : h.div.class("mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground").children(options.meta)
      ),
      options.actions === undefined ? "" : h.div.class("flex shrink-0 flex-wrap items-center gap-2").children(options.actions)
    )
  )
}
