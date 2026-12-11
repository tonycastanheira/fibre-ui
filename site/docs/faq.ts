import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A list of common questions on a help or pricing page, each opening to its answer.",
    "Content people skim for the one question they have, where showing every answer at once would be a wall of text.",
    "Questions that should open from a link, as each has an `id` to link to."
  ],
  whenNotToUse: [
    { text: "Sections the app opens and closes itself, or that need to stay in the model.", instead: "accordion" },
    { text: "One block of extra detail that shows and hides.", instead: "collapsible" },
    { text: "Answers people need to read in full, such as terms or a short guide: show them as text." }
  ],
  usage: `
import { Faq } from "#ui/faq"

Faq(h, {
  exclusive: true,
  items: [
    { id: "faq-refunds", question: "Can I get a refund?", answer: "Yes, within 30 days of paying." },
    { id: "faq-seats", question: "Can I add people later?", answer: h.p.children("Any time, from Settings.") }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the next question, then into the links and buttons of an open answer." },
    { keys: ["Enter"], action: "Opens or closes the focused question." },
    { keys: ["Space"], action: "Opens or closes the focused question, as Enter does." }
  ],
  accessibility: [
    "Each question is a native `<details>` with the question in its `<summary>`, so a screen reader says the question, that it can be pressed, and whether it is expanded or collapsed.",
    "The keys come from the browser, not from the component, so they work before any script runs.",
    "Each question is also a heading, at level 3 by default. A `summary` is exposed as a button, and some browsers flatten what is inside a button, so whether the heading shows up in a screen reader's list of headings depends on the browser and screen reader. Don't rely on heading navigation alone; every question is also reached with `Tab`.",
    "In browsers that support it, finding text in the page with the browser's own search opens a closed answer that matches.",
    "Whether a question is open is shown by its plus sign turning into a cross, not by colour. The sign is hidden from screen readers; the expanded state is read instead.",
    "Each question has a focus outline drawn inside its row."
  ],
  motion: "The plus sign turns 45 degrees into a cross over the theme's fast duration as a question opens, and back as it closes. With `prefers-reduced-motion: reduce` it turns at once. The answer itself appears without animation.",
  responsive: "Questions fill the width they're given and wrap. Each question's row is the whole width, with 16px of padding above and below, so it is easy to tap.",
  aiNotes: [
    "`items` is required. Each needs an `id` unique on the page, a `question` as text, and an `answer` as text or any view.",
    "It keeps no state: the browser opens and closes the questions. `open` only says which starts open; use `accordion` if the app needs to know or change what is open.",
    "With `exclusive`, give each list on the same page its own `name`, or opening a question in one closes a question in the other.",
    "Match `headingLevel` to the page: 3 under a level 2 heading, which is the default.",
    "Don't put links or buttons in the `question`; the whole row is the control."
  ],
  related: ["accordion", "collapsible", "tabs"]
} satisfies Doc
