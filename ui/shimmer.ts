import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * Text with a light passing over it, such as "Thinking…" before the first
 * word of a reply arrives. It's only for the eye: say what's happening to
 * screen readers with `ChatAnnouncer`. With reduced motion it's still text,
 * in the muted colour.
 */
export const Shimmer = <Msg>(h: Html.H<Msg>, options: {
  /** The text to show, such as "Thinking…". */
  readonly text: string
  readonly class?: string | undefined
}) =>
  h.span
    .class(cn(
      "inline-block text-muted-foreground",
      "motion-safe:animate-shimmer motion-safe:bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)]",
      "motion-safe:bg-[length:250%_100%] motion-safe:bg-clip-text motion-safe:text-transparent",
      options.class
    ))
    .attr("data-shimmer", "")
    .children(options.text)
