import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The top of a page in an app: where you are, the page's title, a line about it and its main actions.",
    "Showing facts about the record a page is for, such as its status and due date, under its title.",
    "A header for a section inside a page, with `level: 2`."
  ],
  whenNotToUse: [
    { text: "The top of a landing page.", instead: "hero" },
    { text: "A titled group of settings in a form.", instead: "settings-section" },
    { text: "A message across the top of the page.", instead: "banner" }
  ],
  usage: `
import { PageHeader } from "#ui/page-header"
import { buttonVariants } from "#ui/button"

PageHeader(h, {
  title: "Invoice #10294",
  description: "Sent to Harbour & Co. on 2 January.",
  meta: [h.span.children("Awaiting payment"), h.span.children("Due in 12 days")],
  actions: [
    h.button.class(buttonVariants({ variant: "outline", size: "sm" })).attr("type", "button").on("click", Msg.Downloaded()).children("Download"),
    h.button.class(buttonVariants({ size: "sm" })).attr("type", "button").on("click", Msg.Reminded()).children("Send reminder")
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a `header` element holding the page's heading: an `h1` by default, an `h2` with `level: 2`. A screen reader finds the title first when moving by heading.",
    "There should be one `h1` per page. Use `level: 2` for a header inside a page or inside an app shell's own heading.",
    "Breadcrumbs come before the heading in the reading order, as they do on screen. Use a `breadcrumb`, which is a named navigation landmark.",
    "Actions come after the title and description in the reading order, so people hear what the page is before what they can do on it.",
    "`meta` is plain content. If a fact is shown with colour, such as a status dot, give it words too.",
    "It takes no keyboard input of its own. Your actions are ordinary Tab stops."
  ],
  motion: "Nothing moves.",
  responsive: "The title is 24px and balanced across lines. Actions sit to the right of the title while there's room, and move under it when there isn't; they wrap onto more lines if needed. `meta` items wrap too. On touch screens, prefer default-size buttons over `sm`.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option: everything in it is yours.",
    "`title` is the only required option. It is plain text, not content.",
    "Pass `level: 2` when the page already has an `h1`, such as inside a layout that has one.",
    "Keep actions to the page's two or three main ones; put the rest in a menu.",
    "Pass breadcrumbs as a `breadcrumb` component, not as plain links."
  ],
  related: ["breadcrumb", "hero", "app-shell", "settings-section", "status-dot"]
} satisfies Doc
