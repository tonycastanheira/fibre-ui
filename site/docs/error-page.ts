import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A page that isn't there (404) or a server error (500), as the whole page.",
    "An area of a page that couldn't load, with `level: 2`."
  ],
  whenNotToUse: [
    { text: "A list or search with no results, where nothing went wrong.", instead: "empty" },
    { text: "An error inside a form or next to the thing that failed.", instead: "alert" },
    { text: "An agent's run that failed, in a conversation.", instead: "run-notice" }
  ],
  usage: `
import { ErrorPage } from "#ui/error-page"
import { buttonVariants } from "#ui/button"

ErrorPage(h, {
  code: "404",
  title: "We can't find that page",
  description: "It may have moved, or the link may be wrong.",
  actions: [h.a.class(buttonVariants({})).attr("href", "/").children("Go home")],
  details: \`Reference: \${requestId}\`
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own. Tab reaches the links or buttons you pass in `actions`.",
    "The code, such as \"404\", is large but `aria-hidden`, so a screen reader doesn't read out a number with no meaning. `title` must say what happened in words.",
    "The title is an `h1` by default, so it is the page's heading. Use `level: 2` when the error sits inside a page that already has an `h1`.",
    "It doesn't move focus or announce itself. When the app shows it after navigating, set the document title to say the same and move focus to the top of the page, as for any new page.",
    "`details` is plain small text that can be selected and copied, for a reference a person can quote to support. Don't put anything private in it."
  ],
  motion: "Nothing moves.",
  responsive: "Everything is centred in a column at least 320px tall, with 16px padding at the sides. The code grows from 60px to 72px from 640px up. The actions wrap onto new lines when they don't fit.",
  aiNotes: [
    "`title` is required and must make sense without the code: \"We can't find that page\", not \"Error\".",
    "Pass one or two actions that get people going again, such as \"Go home\" and \"Search\". Don't leave a dead end.",
    "Use `level: 2` when it's inside a page, such as a panel that failed, and pass a smaller `class` such as `min-h-0 py-8`.",
    "Don't show stack traces or internal messages in `description` or `details`."
  ],
  related: ["empty", "alert", "run-notice", "banner"]
} satisfies Doc
