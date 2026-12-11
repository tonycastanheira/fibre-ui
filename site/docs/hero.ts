import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The top of a landing page: the page's main heading, a sentence about the product and one or two actions.",
    "A section high on a marketing page that introduces something new, with an eyebrow linking to the news.",
    "Words beside a screenshot or demo, with `align: \"start\"` and `media`."
  ],
  whenNotToUse: [
    { text: "The top of a page inside an app, with breadcrumbs and actions.", instead: "page-header" },
    { text: "A call to action further down the page.", instead: "cta-band" },
    { text: "A message across the top of every page.", instead: "banner" }
  ],
  usage: `
import { Hero } from "#ui/hero"
import { buttonVariants } from "#ui/button"

Hero(h, {
  eyebrow: "New",
  title: "Ship the whole product, not just the chat box",
  description: "Components you own, themed by a Schema, checked in every theme.",
  actions: [
    h.a.class(buttonVariants({ size: "lg" })).attr("href", "/start").children("Get started"),
    h.a.class(buttonVariants({ variant: "outline", size: "lg" })).attr("href", "/components").children("See the components")
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a `section` with the page's `h1`, so a screen reader finds it first when moving by heading. Use `level: 2` if the page already has an `h1`.",
    "There should be one `h1` per page. Don't use two heroes at level 1.",
    "The eyebrow is plain content above the heading. If it says something like \"New\", the heading still has to make sense on its own, since people jumping by heading skip it.",
    "Actions are your own links or buttons. Use links for going somewhere and give each words that say where, not \"Click here\".",
    "Give an image in `media` an `alt` that says what it shows, or `alt=\"\"` if it is only decoration.",
    "It takes no keyboard input of its own."
  ],
  motion: "Nothing moves.",
  responsive: "The heading is 36px on a phone and 48px from `sm` up, and is balanced across lines. Padding grows from 64px to 96px above and below at `sm`. Actions wrap onto new lines. With `align: \"start\"` and `media`, the words and picture sit side by side from `lg` up and stack below it; the words are aligned to the start of the line, so they mirror in a right-to-left page. Use `size: \"lg\"` buttons, 40px tall, for comfortable tapping.",
  aiNotes: [
    "`title` is required. Keep it under about ten words; it's the page's main heading.",
    "Pass `level: 2` when the hero isn't the first heading on the page, such as in a demo or lower on the page.",
    "Use `media` for a picture beside the words only with `align: \"start\"`; centred, it goes under the words.",
    "Don't put more than two actions in it. The first should be the main one."
  ],
  related: ["page-header", "cta-band", "feature-grid", "logo-cloud", "stats-band"]
} satisfies Doc
