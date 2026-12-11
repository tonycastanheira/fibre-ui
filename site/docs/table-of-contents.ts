import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An \"On this page\" list beside a long page of documentation or an article, linking to its headings.",
    "Showing which part of the page is being read, as the person scrolls."
  ],
  whenNotToUse: [
    { text: "Moving between the app's pages.", instead: "sidebar" },
    { text: "Showing where the page sits in the site.", instead: "breadcrumb" },
    { text: "Switching between views of the same content in place.", instead: "tabs" }
  ],
  usage: `
import { TableOfContents } from "#ui/table-of-contents"

// In the model: \`reading: Schema.optional(Schema.String)\`, the id of the heading in view,
// set from an \`IntersectionObserver\` subscription.
TableOfContents(h, {
  active: model.reading,
  items: [
    { id: "install", label: "Installation" },
    { id: "registry", label: "Name the registries", level: 3 },
    { id: "theme", label: "Theming" }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. Each entry is an ordinary link to `#` and the heading's id, which Tab reaches and Enter follows.",
    "It is a `nav` named by `label`, \"On this page\" by default, so a screen reader lists it with the page's landmarks. The same words are shown above the links but hidden from screen readers, so they're not read twice.",
    "The entry for `active` has `aria-current=\"location\"`, so a screen reader says \"current location\" with it. On screen it is marked by a brand-coloured line, medium weight and the main text colour, not by colour alone.",
    "Level 3 entries are indented. The list is flat, so a screen reader doesn't hear the nesting: write labels that make sense on their own.",
    "Following a link scrolls to the heading, and the browser starts the next Tab from there. Make sure each heading's `id` matches, or the link goes nowhere.",
    "The list hides its bullets with `list-style: none`, so it also carries `role=\"list\"`: without it, Safari's VoiceOver doesn't announce it as a list."
  ],
  motion: "The links' text and line colours change over 150ms on hover and when they become current; with `prefers-reduced-motion: reduce` the change is instant. Scrolling to a heading is the browser's own, smooth only if the page sets `scroll-behavior: smooth`.",
  responsive: "It is as wide as its column, and long labels wrap. Each link is 4px taller than its text above and below, so the targets are small on a touch screen. On a narrow screen, hide it or move it above the page, as there is rarely room beside the text.",
  aiNotes: [
    "`items` is required. Each `id` must be the id of a heading on the page, and unique.",
    "`active` is controlled: the app works out which heading is in view and passes its id. Without it, no entry is current.",
    "`level` is 2, the default, or 3. Don't list deeper headings.",
    "Make it `sticky` in its column with `class`, such as `\"sticky top-24\"`, so it stays in view.",
    "Pass `label` in the page's language: the title \"On this page\" shows when it is left out."
  ],
  related: ["sidebar", "breadcrumb", "navigation-links", "scroll-area"]
} satisfies Doc
