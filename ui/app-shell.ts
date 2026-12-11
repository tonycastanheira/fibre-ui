import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * The frame of an app: a sidebar down the left (such as `sidebar`), a bar
 * across the top, and the page in the rest, which scrolls on its own so the
 * bar and the sidebar stay put. It responds to its own width, not the
 * window's: narrower than 42rem, the sidebar goes above the page; put it in
 * effectcn's `drawer` there if you'd rather hide it.
 *
 * It starts with a "Skip to content" link, and the page is a `<main>` unless
 * you pass `mainElement: "div"`, for a shell inside another page.
 */
export const AppShell = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly sidebar?: View.Input<Msg> | undefined
    readonly header?: View.Input<Msg> | undefined
    readonly children: View.Input<Msg>
    readonly mainId?: string | undefined
    readonly mainElement?: "main" | "div" | undefined
    readonly skipLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const mainId = options.mainId ?? "content"
  const main = (options.mainElement ?? "main") === "main" ? h.main : h.div
  return h.div.class(cn("@container relative h-full min-h-0 bg-background text-foreground", options.class)).children(
    h.div.class("grid h-full min-h-0 grid-rows-[auto_1fr] @2xl:grid-cols-[auto_1fr] @2xl:grid-rows-1").children(
    h.a.attr("href", `#${mainId}`).class(
      "sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border " +
        "focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
    ).children(options.skipLabel ?? "Skip to content"),
    options.sidebar === undefined ? h.div.class("hidden") : h.div.class("min-h-0 border-b @2xl:border-r @2xl:border-b-0").children(options.sidebar),
    h.div.class("grid min-h-0 min-w-0 grid-rows-[auto_1fr]").children(
      options.header === undefined
        ? h.div.class("hidden")
        : h.div.class("flex h-14 items-center gap-3 border-b px-4").children(options.header),
      main.attrs({ id: mainId, tabindex: "-1" }).class("min-h-0 overflow-auto p-4 outline-none @2xl:p-6").children(options.children)
    )
    )
  )
}
