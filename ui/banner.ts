import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { cn } from "#lib/cn"

const tones = {
  info: "border-brand/30 bg-brand-wash",
  success: "border-success/30 bg-success/10",
  warning: "border-warning/40 bg-warning/10",
  danger: "border-destructive/30 bg-destructive/10"
} as const

const icons = {
  info: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 7.5v3.5M8 5h.01",
  success: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM5.5 8.2l1.8 1.8 3.2-3.5",
  warning: "M8 2 1.5 13.5h13zM8 6.5v3M8 11.5h.01",
  danger: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4"
} as const

const iconTone = { info: "text-brand", success: "text-success", warning: "text-warning", danger: "text-destructive" } as const

export type BannerTone = keyof typeof tones

/**
 * A message across the top of a page or a section: maintenance tonight, a
 * trial ending, a failed payment. It is a labelled region, not a live one:
 * it is there when the page loads, so nothing has to announce it. For
 * something that just happened use a toast. `onDismiss` adds a close button.
 */
export const Banner = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `info` by default; `success`, `warning` or `danger`. Sets the colours and the icon. */
    readonly tone?: BannerTone | undefined
    /** The message in one line, shown in bold. It also names the banner's region for a screen reader. */
    readonly title: string
    /** More detail under the title. */
    readonly children?: View.Input<Msg> | undefined
    /** A link or button at the end, such as "See the plans". */
    readonly action?: View.Input<Msg> | undefined
    /** Adds a close button that sends this message. The app removes the banner. */
    readonly onDismiss?: (() => Msg) | undefined
    /** Names the close button. "Dismiss: " and the title by default. */
    readonly dismissLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const tone = options.tone ?? "info"
  return h.section
    .class(cn("flex flex-wrap items-start gap-3 rounded-lg border px-4 py-3 text-[13px]", tones[tone], options.class))
    .attrs({ "aria-label": options.title, "data-tone": tone })
    .children(
      h.svg.class(cn("mt-0.5 size-4 shrink-0", iconTone[tone])).attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({ d: icons[tone], fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
      ),
      // A 14rem basis: on a narrow screen the action and the close button wrap
        // under the text rather than squeezing it into a thin column.
        h.div.class("grid min-w-0 flex-[1_1_14rem] gap-0.5").children(
        h.p.class("m-0 font-medium").children(options.title),
        options.children === undefined ? "" : h.div.class("text-foreground/80").children(options.children)
      ),
      options.action === undefined ? "" : h.div.class("flex shrink-0 items-center gap-2").children(options.action),
      options.onDismiss === undefined
        ? ""
        : h.button.class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "-my-1 -me-2 shrink-0" }))
          .attrs({ type: "button", "aria-label": options.dismissLabel ?? `Dismiss: ${options.title}` })
          .on("click", options.onDismiss)
          .children(
            h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
              h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
            )
          )
    )
}
