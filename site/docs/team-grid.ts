import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An about page that shows the people behind a product, with their roles and links.",
    "A short directory of a team, read rather than managed."
  ],
  whenNotToUse: [
    { text: "Managing members: roles, invites and removing people.", instead: "members-list" },
    { text: "One person in more detail, with their status and actions.", instead: "user-card" },
    { text: "What customers say about the product.", instead: "testimonials" }
  ],
  usage: `
import { TeamGrid } from "#ui/team-grid"

TeamGrid(h, {
  label: "The team",
  people: [
    { name: "Ines Duarte", role: "Design", image: "/team/ines.jpg", links: [{ label: "GitHub", href: "https://github.com/example" }] },
    { name: "Rui Costa", role: "Engineering", bio: "Looks after the API." }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the people's links, in order. The grid has no other Tab stops." },
    { keys: ["Enter"], action: "Follows the focused link." }
  ],
  accessibility: [
    "It's a list named by `label`, so a screen reader says \"The team, list, 4 items\". Each person is headed by their name at `headingLevel`, so people can move from person to person by heading.",
    "Photos have empty `alt`, and the initials shown without a photo are hidden from screen readers: the name heading says who it is.",
    "Each link is named by the person and the link's label, such as \"Ines Duarte on GitHub\", so a list of links still makes sense out of context. The visible word, \"GitHub\", is part of that name, so voice control works.",
    "The role and bio are plain paragraphs, read in order after the name.",
    "`label` is not shown. If there's a visible heading above the grid, use the same words, and set `headingLevel` one below it."
  ],
  motion: "Nothing moves. A link's underline appears on hover at once.",
  responsive: "One column on a phone, two from 640px wide and four from 1024px. With a photo, it fills its column as a square. Without one, initials sit in a 64px circle. Links wrap, 12px apart, and each is at least 24px tall.",
  aiNotes: [
    "`label` and `people` are required, and each person needs a `name` and a `role`.",
    "Names must be unique: they key the list.",
    "Set `headingLevel` to fit the page: one level below the section's heading. It's 3 by default.",
    "A link's `label` is the site's name, such as \"GitHub\" or \"Website\", not a sentence: the person's name is added for screen readers.",
    "Photos are drawn square, cropped to fit. Use square photos of similar framing.",
    "Use `labels` to translate what it says to a screen reader, such as for another language; it replaces `teamGridLabels` key by key. `link` is a function of the person's `name` and the link's `site`, so a translation can put the words in its own order."
  ],
  related: ["user-card", "members-list", "testimonials", "avatar"]
} satisfies Doc
