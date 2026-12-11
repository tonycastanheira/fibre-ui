import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The closing section of a landing page, asking people to take one next step.",
    "A band between sections that points to one action, such as starting a trial."
  ],
  whenNotToUse: [
    { text: "The opening section at the top of a page.", instead: "hero" },
    { text: "A message about the app or the account, such as downtime.", instead: "banner" },
    { text: "Collecting an email address in place.", instead: "newsletter-form" },
    { text: "More than two actions, or a choice between plans.", instead: "pricing-table" }
  ],
  usage: `
import { CtaBand } from "#ui/cta-band"
import { buttonVariants } from "#ui/button"

CtaBand(h, {
  id: "start",
  title: "Start with the parts you need",
  description: "Add one component, or all of them.",
  actions: [
    h.a.class(buttonVariants({ variant: "secondary", size: "lg" })).attr("href", "/docs/install").children("Install"),
    h.a.class(buttonVariants({ variant: "ghost", size: "lg" })).attr("href", "/docs").children("Read the docs")
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own. Tab reaches the links or buttons you pass in `actions`.",
    "It is a `section` labelled by its heading through `aria-labelledby`, so it is a region landmark a screen reader can list and jump to, named by `title`.",
    "The heading is an `h2` by default. Set `headingLevel: 3` when it sits under another `h2`, so the page's outline stays in order.",
    "With `tone: \"brand\"`, the text uses the brand's foreground colour on the brand colour. Check that the actions you pass also stand out there: a `secondary` button, or a ghost button in the brand's foreground colour, reads well.",
    "Make each action's text say where it goes, such as \"Read the docs\", not \"Click here\"."
  ],
  motion: "Nothing moves.",
  responsive: "It fills its container, with 24px padding at the sides on a phone and 48px from 640px up. The heading grows from 24px to 30px text from 640px up. The actions sit side by side, centred, and wrap onto new lines when they don't fit.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the heading, the sentence and the actions are yours.",
    "`id`, `title` and `actions` are required. `id` must be unique on the page: the heading's id is made from it.",
    "Pass one or two actions, as links or buttons. More dilutes the one step it asks for.",
    "Don't pass a default `primary` button on the brand tone: it can blend into the brand colour. Use `secondary`, or `tone: \"quiet\"`.",
    "Don't use it more than once or twice on a page; it's for the close."
  ],
  related: ["hero", "newsletter-form", "pricing-table", "banner", "feature-grid"]
} satisfies Doc
