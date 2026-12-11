import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Dividing two groups of content in a card, a form or a menu, where spacing alone doesn't make the break clear.",
    "Splitting a row of links or actions with a short vertical rule.",
    "An \"or\" between two ways of doing the same thing, such as a sign-in form with a password and a single sign-on button."
  ],
  whenNotToUse: [
    { text: "A break between items in a dropdown menu: the menu has its own separator part.", instead: "menu" },
    { text: "A divider people drag to resize two areas.", instead: "resizable-panels" },
    { text: "Splitting sections that each have a heading. The headings and spacing already do it; a rule adds noise." },
    { text: "Joining buttons into one control.", instead: "button-group" }
  ],
  usage: `
import { Separator } from "#ui/separator"

h.div.children(
  h.p.children("Profile"),
  Separator(h),
  h.nav.attr("aria-label", "Project links").class("flex h-5 items-center gap-3").children(
    h.a.attr("href", "/docs").children("Docs"),
    Separator(h, { props: { orientation: "vertical" } }),
    h.a.attr("href", "/source").children("Source")
  ),
  Separator(h, { variant: "label" }).children("or")
)`,
  keyboard: [],
  accessibility: [
    "It's a `div` with `role=\"separator\"` and `aria-orientation`, so a screen reader announces a separator as it reads past. It isn't focusable and takes no keys.",
    "A rule that is only decoration can be hidden from screen readers: chain `.attr(\"role\", \"none\")` and the kit drops `aria-orientation` too.",
    "With `variant: \"label\"`, the text sits inside the `separator`. ARIA treats a separator's children as presentational, so some screen readers won't read the text. Don't put anything there that people need to hear.",
    "The rule is 1px of the border colour. It's a visual cue only, so the content on either side must make sense without it."
  ],
  motion: "Nothing moves.",
  responsive: "A horizontal separator fills its container's width. A vertical one stretches to the height of the row it sits in, and is at least 1em tall. The label variant keeps its text on one line and shares the rest of the width between the two rules.",
  aiNotes: [
    "Set the direction with `props: { orientation: \"vertical\" }`, not with a class. `orientation` sits under `props`, not at the top level.",
    "A vertical separator needs a parent that is a flex row with a height, such as `flex h-5 items-center`, or it has nothing to stretch to.",
    "For a label, use `variant: \"label\"` and chain `.children(\"or\")`. Keep the text short; it never wraps.",
    "Pass `element` to put the separator's attributes on a builder you already have, instead of a new `div`.",
    "Use `separatorVariants` for another element that should only look like a separator, without its role."
  ],
  related: ["button-group", "menu", "toolbar", "card"],
  options: {
    Separator: {
      variant: "The look: `default` is a 1px rule in the border colour, `strong` in the text colour, `brand` in the brand colour, `dashed` a dashed line, and `label` puts its children between two rules. `default` when left out.",
      element: "A `div` builder to turn into the separator, to stack it on another part. `h.div` when left out.",
      props: "The kit's props. `orientation` is `\"horizontal\"` (the default) or `\"vertical\"`, and sets `aria-orientation` and `data-orientation`."
    }
  }
} satisfies Doc
