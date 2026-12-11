import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const tones = {
  online: "bg-success",
  busy: "bg-destructive",
  away: "bg-warning",
  offline: "bg-muted-foreground/60",
  brand: "bg-brand"
} as const

export type StatusTone = keyof typeof tones

/**
 * A small coloured dot with its word beside it: "Online", "Deploying".
 * The word is always there, for a screen reader if `hideLabel` hides it on
 * screen, so the dot is never the only sign. `pulse` animates it, except
 * for people who ask for reduced motion.
 */
export const StatusDot = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly tone: StatusTone
    readonly label: string
    readonly pulse?: boolean | undefined
    readonly hideLabel?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  h.span.class(cn("inline-flex items-center gap-1.5 text-[13px]", options.class)).attr("data-tone", options.tone).children(
    h.span.class("relative inline-flex size-2 shrink-0").attr("aria-hidden", "true").children(
      options.pulse === true
        ? h.span.class(cn("absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping", tones[options.tone]))
        : "",
      h.span.class(cn("relative size-2 rounded-full", tones[options.tone]))
    ),
    h.span.class(options.hideLabel === true ? "sr-only" : "").children(options.label)
  )
