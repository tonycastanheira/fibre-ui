import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A list, table or page that has nothing in it yet, where people need to know why and what to do next.",
    "A search or filter that matched nothing, with a way to clear it.",
    "A section that is empty because of a setting or a permission, with a sentence saying which."
  ],
  whenNotToUse: [
    { text: "Content that is still loading.", instead: "skeleton" },
    { text: "Something that went wrong and may work if tried again.", instead: "alert" },
    { text: "A whole page that wasn't found or failed.", instead: "error-page" },
    { text: "A short note inside a form or a card that needs no picture or actions. Write a plain sentence." }
  ],
  usage: `
import { Button } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"

// In the messages: \`PressedNewProject: {}\`.
Empty(h, { variant: "outline" }).children(
  EmptyHeader(h).children(
    EmptyMedia(h, { variant: "icon" }).children(folderIcon),
    EmptyTitle(h).children("No projects yet"),
    EmptyDescription(h).children("Projects keep your pages and settings together.")
  ),
  EmptyContent(h).children(
    Button(h, { onPress: Msg.PressedNewProject() }).children("New project")
  )
)`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own. Only the buttons and links put in `EmptyContent` can be focused.",
    "It is plain `div` and `p` elements with no role, so a screen reader reads the title and description as text, in order.",
    "`EmptyMedia` is `aria-hidden`, so an icon in it is never read out. Don't put meaning only in the picture.",
    "`EmptyTitle` is a `p`, not a heading. If the empty state stands in for a whole section, wrap the title's text in a heading at the right level so it appears in the page outline.",
    "Links in `EmptyDescription` are underlined, so they don't rely on colour.",
    "When the list empties because of something the person did, such as a filter, move focus or announce the change, so a screen reader user knows the list is now empty."
  ],
  motion: "Nothing moves.",
  responsive: "It fills the width of its container and centres its content. The header and actions are at most 384px wide, and the actions wrap onto more rows on a narrow screen. `size: \"sm\"` reduces the padding from 48px to 24px top and bottom, for a card or a panel.",
  aiNotes: [
    "Put `EmptyHeader` (with `EmptyMedia`, `EmptyTitle` and `EmptyDescription`) first, then `EmptyContent` with the actions.",
    "Say why it's empty and what to do, in the description. Don't write \"No data\" alone.",
    "Give one main action, as a `Button`, and at most one more. Use the same `size` for the whole empty state; the parts follow it.",
    "Use `variant: \"outline\"` when it stands alone on a page, and the default inside a card or table that already has a border.",
    "Don't show it while content is loading. Show a skeleton, and the empty state only once the result is known to be empty."
  ],
  related: ["skeleton", "error-page", "alert", "card"],
  options: {
    Empty: {
      variant: "Its border: `default` has none, `outline` draws a dashed border with rounded corners. `default` when left out.",
      size: "Its spacing: `default` is roomy, for a page; `sm` is compact, for a card or panel, and shrinks the media and text too. `default` when left out."
    },
    EmptyMedia: {
      variant: "How the media is drawn: `default` shows the icon or picture as it is, `icon` sets an icon on a small bordered tile. `default` when left out."
    }
  }
} satisfies Doc
