import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A person at a glance: their picture, name, role, status, a few facts and what you can do, such as message them.",
    "A grid of people where each card has actions, such as a directory."
  ],
  whenNotToUse: [
    { text: "A long list of members with roles to change.", instead: "members-list" },
    { text: "A marketing page about the team.", instead: "team-grid" },
    { text: "A card that shows on hover over a name.", instead: "preview-card" }
  ],
  usage: `
import { UserCard } from "#ui/user-card"
import { StatusDot } from "#ui/status-dot"
import { buttonVariants } from "#ui/button"

UserCard(h, {
  name: "Ines Duarte",
  role: "Design lead",
  status: StatusDot(h, { tone: "online", label: "Online" }),
  facts: [
    { label: "Team", value: "Product" },
    { label: "Local time", value: "14:20 in Lisbon" }
  ],
  actions: [
    h.a.class(buttonVariants({ size: "sm" })).attr("href", "/messages/ines").children("Message")
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's an `article` headed by the name at `headingLevel`, so a list of cards can be moved through by heading.",
    "The photo has empty `alt`, and the initials shown without a photo are hidden from screen readers: the heading says who it is.",
    "Facts are a description list, so a screen reader reads each label with its value.",
    "`status` and `actions` are drawn as you pass them. Give a status with words, such as a `status-dot`, not a bare colour. Name actions so they make sense on their own, such as \"Message Ines\", when there are many cards on a page.",
    "It takes no keyboard input of its own. Tab reaches whatever you pass in `actions`."
  ],
  motion: "Nothing moves.",
  responsive: "The card fills its container. The name, role and fact values are cut with an ellipsis when there's no room, so on a narrow screen a long name may be cut; the full text is still read by a screen reader. Actions wrap onto more lines. The picture is 48px.",
  aiNotes: [
    "`name` is the only required option.",
    "Set `headingLevel` to fit the page. It's 3 by default.",
    "`image` is a URL, not an element. Without it, the name's first two initials are shown.",
    "Pass actions as buttons or links styled with `buttonVariants`, such as `size: \"sm\"`.",
    "Keep facts short: values are cut to one line."
  ],
  related: ["team-grid", "members-list", "avatar", "status-dot", "preview-card", "card"]
} satisfies Doc
