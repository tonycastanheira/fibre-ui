import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** Its outline: rounded corners, a line of text, or a circle. */
export type SkeletonShape = "default" | "text" | "circle"

type SkeletonOptions = {
  readonly shape?: SkeletonShape | undefined
  readonly class?: string | undefined
}

const shapes: Record<SkeletonShape, string> = {
  default: "rounded-md",
  text: "h-3 w-full rounded-sm",
  circle: "rounded-full"
}

/** The skeleton's classes, to make another element pulse like one. */
export const skeletonVariants = (options: SkeletonOptions = {}): string =>
  cn("block shrink-0 animate-pulse bg-foreground/8 motion-reduce:animate-none", shapes[options.shape ?? "default"], options.class)

/**
 * A grey shape that holds the place of content while it loads. It is
 * hidden from screen readers: mark the loading region with `aria-busy` and
 * say it is loading in a `role="status"` element. Size it with `class`.
 */
export const Skeleton = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `default` has rounded corners, `text` is a 12px-tall full-width line, `circle` is round. `default` when left out. */
    readonly shape?: SkeletonShape | undefined
    readonly class?: string | undefined
  } = {}
) => h.div.class(skeletonVariants(options)).attrs({ "aria-hidden": "true", "data-shape": options.shape ?? "default" })
