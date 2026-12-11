import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Holding the place of content that is loading, in its rough shape, so the page doesn't jump when it arrives.",
    "Lists, cards and profiles whose layout is known before their data is.",
    "Loads that take more than a moment, where a blank area would look broken."
  ],
  whenNotToUse: [
    { text: "A short wait for an action, such as saving, or content whose shape isn't known.", instead: "spinner" },
    { text: "A long task with known progress.", instead: "progress" },
    { text: "A list that loaded and turned out empty.", instead: "empty" },
    { text: "A shimmer over text that is being written, such as an AI reply.", instead: "shimmer" }
  ],
  usage: `
import { Skeleton } from "#ui/skeleton"

// While \`model.profile\` is loading:
h.div.attr("aria-busy", "true").children(
  h.span.class("sr-only").attr("role", "status").children("Loading the profile"),
  h.div.class("flex items-center gap-3").children(
    Skeleton(h, { shape: "circle", class: "size-10" }),
    h.div.class("grid flex-1 gap-2").children(
      Skeleton(h, { shape: "text", class: "w-2/5" }),
      Skeleton(h, { shape: "text", class: "w-1/4" })
    )
  ),
  Skeleton(h, { class: "h-28 w-full" })
)`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input and can't be focused.",
    "Each skeleton is `aria-hidden`, so a screen reader hears nothing of it. The app must say that the region is loading.",
    "Mark the region that loads with `aria-busy=\"true\"` and remove it when the content arrives. Add a `role=\"status\"` element with text such as \"Loading the profile\", as in the example, so the wait is announced.",
    "Its grey is a hint, not information, so it doesn't need text contrast. Don't put anything people must read on a skeleton."
  ],
  motion: "Each skeleton pulses, fading its opacity in and out every 2 seconds, for as long as it is shown. With `prefers-reduced-motion: reduce`, it has `motion-reduce:animate-none`, so it stays still.",
  responsive: "It has no size of its own, except `shape: \"text\"`, which is 12px tall and full width. Size it with classes, in the same units as the content it stands for, so it reflows with the layout on a narrow screen.",
  aiNotes: [
    "Always size it with `class`, such as `h-4 w-32` or `size-10`. A default or circle skeleton with no size has no height, so it doesn't show.",
    "Match the shape and size of the real content, so nothing jumps when it loads.",
    "Mark the loading region with `aria-busy` and announce it with a `role=\"status\"`: the skeleton itself is hidden from screen readers.",
    "Don't show skeletons forever: once loading fails, show an error, and once it finds nothing, show an empty state.",
    "Use `skeletonVariants` to make another element pulse like one."
  ],
  related: ["spinner", "shimmer", "empty", "progress"],
  options: {
    Skeleton: {
      shape: "Its outline: `default` has rounded corners, `text` is a 12px-tall full-width line, and `circle` is round. `default` when left out."
    }
  }
} satisfies Doc
