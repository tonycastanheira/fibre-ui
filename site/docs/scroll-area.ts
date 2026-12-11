import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A box of fixed size whose content may be longer than it, such as a list of tags in a sidebar or the body of a popover.",
    "A scrollbar that matches the theme and stays out of the way until people hover or scroll.",
    "Fading the edges that have more content beyond them, with `fade`, so people can see there's more to scroll."
  ],
  whenNotToUse: [
    { text: "Thousands of rows. A scroll area draws every one of them.", instead: "virtual-list" },
    { text: "The page itself. Let the browser scroll it." },
    { text: "A table wider than the screen. Its container already scrolls sideways.", instead: "table" }
  ],
  usage: `
import { ScrollArea } from "effect/ui/kit"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"

ScrollArea(h, {
  view: (scrollArea) =>
    ScrollAreaRoot(h, scrollArea, { class: "h-64 w-60" }).children(
      ScrollAreaViewport(h, scrollArea, { fade: "y" })
        .attrs({ role: "region", "aria-label": "Release tags" })
        .children(
          ScrollAreaContent(h, scrollArea, { class: "p-3" }).children(/* the list */)
        ),
      ScrollAreaScrollbar(h, scrollArea)
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Focuses the viewport while its content overflows, so it can be scrolled from the keyboard. It isn't a Tab stop when nothing overflows." },
    { keys: ["ArrowDown"], action: "Scrolls a little. `ArrowUp`, `ArrowLeft` and `ArrowRight` scroll the other ways. These are the browser's own scrolling keys." },
    { keys: ["PageDown"], action: "Scrolls by a screenful. `PageUp` scrolls back, and `Space` scrolls down." },
    { keys: ["Home"], action: "Scrolls to the top. `End` scrolls to the bottom." }
  ],
  accessibility: [
    "It's a native scroll container, so scrolling by keyboard, wheel, touch and screen reader all work as they do anywhere else.",
    "The viewport gets `tabindex=\"0\"` while its content overflows, so people who don't use a mouse can scroll it. Give it a role and a name, such as `role=\"region\"` and an `aria-label`, so focusing it announces something.",
    "The custom scrollbars and the corner are `aria-hidden`: they're for the mouse. Screen readers don't need them.",
    "The root and content have `role=\"presentation\"`, so they add nothing to what's read.",
    "The focused viewport shows the theme's 2px focus outline, drawn inside its edge so the frame doesn't clip it.",
    "With the default `visibility: \"hover\"`, the scrollbar is hidden until the pointer is over the area or the content scrolls. If people need to see at once that there's more, use `fade` or `visibility: \"always\"`."
  ],
  motion: "The scrollbar fades in and out over 150ms, and its thumb darkens over 150ms on hover and while scrolling. The fade at the edges follows the scroll position, with no transition. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the scrollbar show and hide at once.",
  responsive: "Set the size with `class` on `ScrollAreaRoot`; it doesn't size itself. On touch screens people scroll with a finger as usual, and `overscroll-behavior: contain` stops the page scrolling once the area reaches its end. The scrollbar is 10px wide, which suits a mouse; touch doesn't need it. Phones have no hover, so with `visibility: \"hover\"` the scrollbar shows only while scrolling.",
  aiNotes: [
    "Give `ScrollAreaRoot` a height or a width with `class`, or nothing overflows and nothing scrolls.",
    "Put padding on `ScrollAreaContent`, not on the viewport.",
    "Draw a `ScrollAreaScrollbar` per axis that can overflow: `orientation: \"horizontal\"` for sideways. Add a `ScrollAreaCorner` when both can.",
    "Give the viewport `role=\"region\"` and an `aria-label` when it can take focus.",
    "Don't nest a scroll area inside another that scrolls the same way.",
    "Don't use it for very long lists. Use `virtual-list`, which draws only the rows on screen."
  ],
  related: ["virtual-list", "table", "popover", "sidebar"],
  options: {
    ScrollAreaViewport: {
      fade: "Which edges fade out while there's more content beyond them: `none`, the default, `y` for the top and bottom, `x` for the left and right."
    },
    ScrollAreaScrollbar: {
      orientation: "`vertical`, the default, or `horizontal`.",
      keepMounted: "Draws the scrollbar even while its axis doesn't overflow. Off by default, when it returns `undefined`.",
      visibility: "`hover`, the default, shows the scrollbar while the pointer is over the area or the content scrolls. `always` keeps it shown."
    }
  }
} satisfies Doc
