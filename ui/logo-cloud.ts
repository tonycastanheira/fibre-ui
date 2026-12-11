import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One logo: the company's name (read out, and shown if there's no picture), and its picture or SVG. */
export interface Logo<Msg> {
  readonly name: string
  readonly logo?: View.Input<Msg> | undefined
  readonly href?: string | undefined
}

/**
 * "Trusted by": a row of customers' logos under a short line. A list, each
 * logo named for a screen reader; without a picture the name itself is
 * shown in a wordmark style. Logos are muted until hovered, so they don't
 * shout over the page.
 */
export const LogoCloud = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The line shown above the logos, such as "Used by teams at". It names the section too. */
    readonly label: string
    /** The logos, in order. */
    readonly logos: ReadonlyArray<Logo<Msg>>
    readonly class?: string | undefined
  }
) =>
  h.section.class(cn("grid gap-6 py-8 text-center", options.class)).attr("aria-label", options.label).children(
    h.p.class("m-0 text-sm text-muted-foreground").children(options.label),
    h.ul.attr("role", "list").class("m-0 flex list-none flex-wrap items-center justify-center gap-x-10 gap-y-6 p-0").children(
      ...options.logos.map((each) => {
        const mark = each.logo === undefined
          ? h.span.class("text-lg font-semibold tracking-tight").children(each.name)
          : h.span.class("inline-flex h-7 items-center [&_img]:h-full [&_svg]:h-full").attrs({ role: "img", "aria-label": each.name }).children(each.logo)
        return h.li.key(each.name).class("text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground").children(
          each.href === undefined ? mark : h.a.class("inline-flex min-h-6 items-center rounded-sm text-inherit no-underline").attr("href", each.href).children(mark)
        )
      })
    )
  )
