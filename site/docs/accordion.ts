import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A list of questions and answers, such as a FAQ, where people read one or two answers, not all of them.",
    "Settings or details grouped under headings, where showing every group at once would make a long page.",
    "Secondary content that most people skip, but that should stay on the page and be found by find-in-page."
  ],
  whenNotToUse: [
    { text: "One section that shows and hides on its own, with no siblings.", instead: "collapsible" },
    { text: "Switching between views where exactly one is always shown.", instead: "tabs" },
    { text: "Content everyone needs to read, or a short page where hiding it saves little. Show it as it is." },
    { text: "Steps that must be done in order.", instead: "stepper" }
  ],
  usage: `
import { Accordion, AccordionItem } from "effect/ui/kit"
import {
  AccordionContent,
  AccordionHeader,
  AccordionItemRoot,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger
} from "#ui/accordion"

// In the model: \`open: Schema.Array(Schema.String)\`, the values of the open items.
// In the messages: \`Toggled: { open: Schema.Array(Schema.String) }\`.
Accordion(h, {
  key: "faq",
  props: { value: model.open },
  onEmit: { Toggled: ({ value }) => Msg.Toggled({ open: value }) },
  view: (accordion) =>
    AccordionRoot(h, accordion, { variant: "card" }).children(
      questions.map((entry, index) =>
        AccordionItem(h, {
          key: entry.id,
          props: { value: entry.id, index },
          view: (item) =>
            AccordionItemRoot(h, item).children(
              AccordionHeader(h, item, { level: 3 }).children(AccordionTrigger(h, item).children(entry.question)),
              AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(entry.answer)))
            )
        })
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the next trigger, or to a link or control inside an open panel. `Shift+Tab` moves back." },
    { keys: ["Enter"], action: "Opens or closes the focused item. `Space` does the same." }
  ],
  accessibility: [
    "Each trigger is a native `button` inside a heading, an `h3` unless `level` on `AccordionHeader` says otherwise, with `aria-expanded` and, while open, `aria-controls` pointing at its panel. A screen reader reads the question as a button in a heading of that level, and says whether it is expanded or collapsed.",
    "Each open panel has `role=\"region\"` and `aria-labelledby` set to its trigger, so it is named by its question.",
    "The arrow keys don't move between triggers, following the ARIA Authoring Practices accordion pattern. Tab reaches each one.",
    "Open and closed are shown by the chevron, which points down when closed and up when open, as well as by `aria-expanded`, so state isn't carried by colour. In the `separated` variant an open item's border also darkens and its card takes a muted tint.",
    "A closed panel leaves the page unless the `Accordion` has `keepMounted` or `hiddenUntilFound`. With `hiddenUntilFound`, find-in-page searches closed panels and opens the one it matches.",
    "A disabled item's trigger is natively disabled, so it leaves the Tab order, and dims to 50% opacity. Say why it's disabled in nearby text.",
    "Set `level` on `AccordionHeader` so the headings fit the page's outline: `2` when the accordion sits right under the page's `h1`, `4` inside a section headed by an `h3`.",
    "Each trigger keeps the theme's 2px focus outline; in the `card` and `separated` variants it is drawn just inside the trigger, so the card's edge doesn't hide it."
  ],
  motion: "The panel's height animates open and closed over 200ms, and the chevron turns over 200ms. In the `separated` variant, an item's border and background change colour over the theme's fast duration. With `prefers-reduced-motion: reduce`, each of these is switched off, so the panel opens at once.",
  responsive: "It fills the width of its container and the triggers wrap long questions onto more lines. Each trigger spans the full row and is at least 44px tall, so it is easy to tap. Nothing changes on narrow screens.",
  aiNotes: [
    "It has no text of its own: the triggers and panels show only what you pass, so translate those.",
    "`value` on the `Accordion` is required and controlled: store the list from `Toggled` and pass it back, or nothing opens.",
    "Each `AccordionItem` needs a unique `key` and `props.value`. Pass `index` so the items get `data-index`.",
    "Set `multiple: true` on the `Accordion` props to let more than one item be open. Without it, opening one closes the others.",
    "`AccordionPanel` returns `undefined` once closed: chain with `?.children(...)`, never `.children(...)`.",
    "Put padding in `AccordionContent`, not on `AccordionPanel`, or the panel can't shrink to zero height.",
    "Put `AccordionTrigger` inside `AccordionHeader`. Don't put buttons or links inside the trigger.",
    "Pass `level` to `AccordionHeader` to match the page's heading outline. It is `3` when left out.",
    "Set `variant` on `AccordionRoot` only. The items, triggers and content follow it."
  ],
  related: ["collapsible", "tabs", "faq"]
} satisfies Doc
