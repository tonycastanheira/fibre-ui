import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Listing what a product does on a landing page, as short cards with a title and a sentence each.",
    "Three to eight features of equal weight, each with an optional icon and a link to read more."
  ],
  whenNotToUse: [
    { text: "Comparing plans feature by feature.", instead: "comparison-table" },
    { text: "Headline numbers.", instead: "stats-band" },
    { text: "Cards that each open a record or hold actions.", instead: "card" },
    { text: "The top of the page with its main heading.", instead: "hero" }
  ],
  usage: `
import { FeatureGrid } from "#ui/feature-grid"

FeatureGrid(h, {
  headingLevel: 3,
  items: [
    { title: "Themes as a Schema", description: "Every colour role checked when the theme is made.", icon: paletteIcon },
    { title: "Source you own", description: "Each component lands in your project.", href: "/docs/install", linkLabel: "How to install" },
    { title: "Keyboard first", description: "Every control works from the keyboard." }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a list, so a screen reader says how many features there are. Each card's title is a heading, at `headingLevel` (3 by default), so people can jump between features by heading.",
    "Set `headingLevel` one below the heading of the section the grid is in, so the outline stays in order.",
    "Icons are hidden from screen readers; the title says what the feature is.",
    "A card with `href` ends in a link whose text is \"More about <title>\" by default, so it says where it goes when read out of context in a list of links. If you pass `linkLabel`, keep it specific; never \"Learn more\".",
    "Pass `label` only when no visible heading introduces the grid.",
    "It takes no keyboard input of its own. Links are ordinary Tab stops."
  ],
  motion: "Nothing moves. A link is underlined on hover, at once.",
  responsive: "One column below the `sm` breakpoint, two from `sm`, and `columns` (3 by default) from `lg`. The cards in a row share the same height. Links are text, so leave them their own line, as the card does.",
  aiNotes: [
    "`items` is required. Each `title` must be unique: it keys the card.",
    "Pass an SVG as `icon`; it is sized to 18px in a 36px tile. Don't pass text or an image with meaning, since it's hidden from screen readers.",
    "Keep `description` to one or two sentences.",
    "Don't make the whole card a link or put buttons in it: use `href` for the link at the end.",
    "Pass `labels` to translate the default link text, `more`, a function of `{ title }`. `featureGridLabels` is the English default; a card's own `linkLabel` wins over it."
  ],
  related: ["hero", "stats-band", "cta-band", "card", "testimonials"]
} satisfies Doc
