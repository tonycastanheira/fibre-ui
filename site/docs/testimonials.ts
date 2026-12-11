import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Quotes from customers on a landing page, each with who said it.",
    "Several short quotes of different lengths, laid out in columns."
  ],
  whenNotToUse: [
    { text: "The logos of companies that use a product, with no quotes.", instead: "logo-cloud" },
    { text: "The people behind a product.", instead: "team-grid" },
    { text: "Numbers that show a product's reach.", instead: "stats-band" }
  ],
  usage: `
import { Testimonials } from "#ui/testimonials"

Testimonials(h, {
  label: "What customers say",
  items: [
    { quote: "We moved our whole app over in a week.", name: "First customer", role: "CTO, Example Ltd", image: "/people/first.jpg" },
    { quote: "The screen reader support is the best we've used.", name: "Second customer", role: "Designer" }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own, and has nothing to focus.",
    "It is a list named by `label`, so a screen reader says how many quotes there are.",
    "Each quote is a `figure` with a `blockquote` and a `figcaption` with the person's name and role: the structure a screen reader expects for a quote and its source.",
    "The quote marks are added for you, so don't put them in `quote`.",
    "Photos have empty `alt`: the name beside them says who it is. Without a photo, the initials are `aria-hidden` for the same reason.",
    "In columns, the quotes read down the first column, then the next, which is the order a screen reader reads them."
  ],
  motion: "Nothing moves.",
  responsive: "One column on a phone, two from 768px and three from 1024px. Cards don't split across columns. Photos are 36px circles, cropped to fill.",
  aiNotes: [
    "`label` and `items` are required. Each item needs `quote` and `name`; `role` and `image` are optional.",
    "Each `name` must be unique in the list: it keys the card.",
    "Use real quotes from real customers, with their permission. Don't make them up.",
    "Use square photos; others are cropped to the middle."
  ],
  related: ["logo-cloud", "team-grid", "stats-band", "feature-grid"]
} satisfies Doc
