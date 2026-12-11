import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Grouping a heading, some content and its actions into one box, such as a plan, a project or a person.",
    "A grid of items of the same kind that people compare or pick from.",
    "A panel on a dashboard or settings page that stands apart from what's around it."
  ],
  whenNotToUse: [
    { text: "A long list of records with the same fields.", instead: "table" },
    { text: "A message about the page that needs attention.", instead: "alert" },
    { text: "A group of form fields under one name.", instead: "fieldset" },
    { text: "A single headline figure with a label.", instead: "stat-card" },
    { text: "Content that has no heading. A card around one paragraph adds a border and nothing else." }
  ],
  usage: `
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "#ui/card"
import { Button } from "#ui/button"

// In the messages: \`ManagedSeats: {}\`.
Card(h).children(
  CardHeader(h).children(
    CardTitle(h).children("Team plan"),
    CardDescription(h).children("Billed monthly. Change or cancel at any time.")
  ),
  CardContent(h).children(h.p.children("£24 per seat")),
  CardFooter(h, { border: true }).children(
    Button(h, { onPress: Msg.ManagedSeats() }).children("Manage seats")
  )
)`,
  keyboard: [],
  accessibility: [
    "It's a `<div>` with no role, so a screen reader reads its content in order. It takes no keys of its own; the buttons and links inside keep theirs.",
    "`CardTitle` is a heading, `<h3>` by default, so screen-reader users can jump from card to card by heading. Set `headingLevel` to one below the heading the cards sit under, so the outline doesn't skip a level: `headingLevel: 2` for cards straight under the page's `<h1>`.",
    "`CardDescription` is a paragraph. Nothing links it to the title.",
    "For a card that is one big link, style the `<a>` with `cardVariants` rather than wrapping a card in a link. Keep the link's text short: everything inside it becomes its name.",
    "The default card is set apart by a hairline border and the card background, `outline` by the border alone, and `muted` by the muted background.",
    "`CardMedia` is a box for an image or video. Give the image `alt` text, or `alt=\"\"` when it only decorates."
  ],
  motion: "Nothing moves.",
  responsive: "It's as wide as its container and as tall as its content. Its inline padding is 20px, or 16px at `size: \"sm\"`, which suits narrow screens. A `CardAction` keeps the top end corner and the title wraps beside it. Put cards in a grid that drops to one column on a narrow screen. `CardFooter` wraps its buttons onto more lines when they don't fit.",
  aiNotes: [
    "It has no text of its own: every word in it is yours, so translate those.",
    "No option is required. Set `size` on `Card` only: every part inside reads it.",
    "Set `CardTitle`'s `headingLevel` to fit the page: 3 by default, 2 when the cards sit straight under the page title.",
    "Put `CardAction` inside `CardHeader`, after the title and description. It takes the top end corner only there.",
    "Put `CardMedia` first and give the card `class: \"pt-0\"`, so the image reaches the top edge.",
    "Don't nest cards inside cards.",
    "Don't use a card as a button with `.on(\"click\", ...)` on the `<div>`: it isn't focusable. Put a button or link inside, or style one with `cardVariants`."
  ],
  related: ["stat-card", "user-card", "settings-section", "empty"]
} satisfies Doc
