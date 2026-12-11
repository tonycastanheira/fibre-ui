import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Beside a button's or a link's words, to help people find it at a glance: Download, Settings, Share.",
    "Marking a status that also has words, such as a tick beside \"Deployed\".",
    "An icon-only button in a dense toolbar, when the button itself carries a name.",
    "Any icon from Lucide's set, browsed and searched on the icons page."
  ],
  whenNotToUse: [
    { text: "Showing a person.", instead: "avatar" },
    { text: "A status on its own, coloured dot and all.", instead: "status-dot" },
    { text: "A wait whose end isn't known.", instead: "spinner" },
    { text: "As the only way to say what a button does, without a name on the button." }
  ],
  usage: `
import { Download, CircleCheck } from "lucide"
import { Icon } from "#ui/icon"

// Beside words: decoration, hidden from screen readers.
h.button.attr("type", "button").children(Icon(h, { icon: Download }), "Download")

// Alone and meaningful: an image with a name.
Icon(h, { icon: CircleCheck, label: "Done", class: "size-5 text-success" })

// An icon-only button: the button carries the name, not the icon.
h.button.attrs({ type: "button", "aria-label": "Download" }).children(Icon(h, { icon: Download }))`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own: it's never a Tab stop. Put it inside a button or a link to make it something to press.",
    "Without `label` it's `aria-hidden`, so a screen reader skips it and reads the words beside it. That's right whenever there are words.",
    "With `label` it's `role=\"img\"` with that name, for an icon that means something on its own, such as a status. Say what it means, not what it looks like: \"Done\", not \"Green tick\".",
    "An icon-only button needs a name on the button, with `aria-label` or visually hidden text. A `label` on the icon inside a button also names it, but a name on the button is clearer.",
    "It draws in `currentColor`, so it takes the text colour around it and meets the same contrast. Don't let colour alone carry meaning: a red icon still needs a word or a label.",
    "Its strokes are `stroke` lines, so Windows high contrast draws them in the system's text colour."
  ],
  motion: "Nothing moves. Animate it only with classes of your own, and let Fibre UI's stylesheet stop them when reduced motion is asked for.",
  responsive: "It is `size-4` (16px) unless `class` sets another size, and doesn't shrink in a flex row. Its stroke is the theme's `--icon-stroke` on Lucide's 24 unit grid, so a smaller icon draws thinner lines; `absoluteStroke` keeps them the same width in pixels at any size. As part of a button, the button sets the size to tap, not the icon.",
  aiNotes: [
    "Import icons by name from `lucide`, such as `import { ChevronDown } from \"lucide\"`, never from `lucide-react`: this is not React.",
    "`icon` is the imported value, not a string: `Icon(h, { icon: ChevronDown })`.",
    "Leave out `label` when words are beside the icon. Set it only when the icon stands alone and means something.",
    "Size it with a class, such as `size-5`, and colour it with a text class, such as `text-muted-foreground`. Don't set `stroke` or `fill`.",
    "To change every icon's weight, set `--icon-stroke` in CSS rather than `strokeWidth` on each icon.",
    "Find icon names on the icons page or at lucide.dev, and use the current name: old aliases such as `AlertCircle` are kept only for old code."
  ],
  related: ["button", "status-dot", "badge", "spinner"]
} satisfies Doc
