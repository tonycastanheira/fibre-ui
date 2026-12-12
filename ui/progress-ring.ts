import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const sizes = { sm: 32, md: 48, lg: 72 } as const

/**
 * Progress as a ring, with the number inside it at the larger sizes. It is a
 * `progressbar` with its value and a name, so a screen reader hears
 * "Storage used, 72%". Pass `valueText` to say it another way ("7 of 10").
 */
export const ProgressRing = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names it for a screen reader, such as "Storage used". Not shown. */
    readonly label: string
    /** How far along, from 0 to `max`. */
    readonly value: number
    /** The value when complete; 100 by default. */
    readonly max?: number | undefined
    /** Says the value another way, such as "7 of 10", inside the ring and to a screen reader. The percentage by default. */
    readonly valueText?: string | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage. The browser's when left out. */
    readonly locale?: string | undefined
    /** `sm` is 32px with no number inside, `md` 48px (the default), `lg` 72px. */
    readonly size?: keyof typeof sizes | undefined
    /** The ring's colour; `brand` by default. */
    readonly tone?: "brand" | "success" | "warning" | "destructive" | undefined
    readonly class?: string | undefined
  }
) => {
  const max = options.max ?? 100
  // A value that isn't a number counts as none; the value is kept between 0 and `max`, as a progress bar's must be.
  const value = Number.isFinite(options.value) ? Math.min(Math.max(0, max), Math.max(0, options.value)) : 0
  const share = max <= 0 ? 0 : value / max
  const percent = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 }).format(share)
  const size = sizes[options.size ?? "md"]
  const stroke = size >= 48 ? 5 : 4
  const radius = (size - stroke) / 2
  const length = 2 * Math.PI * radius
  return h.div
    .class(cn("relative inline-grid shrink-0 place-items-center", options.class))
    .style({ width: `${size}px`, height: `${size}px` })
    .attrs({
      role: "progressbar",
      "aria-label": options.label,
      "aria-valuemin": "0",
      "aria-valuemax": String(max),
      "aria-valuenow": String(value),
      "aria-valuetext": options.valueText ?? percent
    })
    .children(
      h.svg.class("absolute inset-0 -rotate-90").attrs({ viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true" }).children(
        h.circle.attrs({ cx: String(size / 2), cy: String(size / 2), r: String(radius), fill: "none", stroke: "var(--muted)", "stroke-width": String(stroke) }),
        h.circle.class("transition-[stroke-dashoffset] duration-(--duration-slow) motion-reduce:transition-none").attrs({
          cx: String(size / 2),
          cy: String(size / 2),
          r: String(radius),
          fill: "none",
          stroke: `var(--${options.tone ?? "brand"})`,
          "stroke-width": String(stroke),
          "stroke-linecap": "round",
          "stroke-dasharray": String(length),
          "stroke-dashoffset": String(length * (1 - share))
        })
      ),
      size >= 48
        ? h.span.class(cn("relative font-semibold tabular-nums", size >= 72 ? "text-base" : "text-[11px]")).attr("aria-hidden", "true")
          .children(options.valueText ?? percent)
        : ""
    )
}
