import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Facts about one thing, each with a name, such as an order's number, date, status and total.",
    "A read-only summary of a profile or a setting, before the person chooses to edit it.",
    "Details that mix text with small parts, such as a badge for a status or a link to a related record."
  ],
  whenNotToUse: [
    { text: "Many things compared by the same facts, one row each.", instead: "table" },
    { text: "Facts the person edits in place.", instead: "inline-edit" },
    { text: "A few headline numbers with how they changed.", instead: "stat-card" },
    { text: "Raw structured data, such as an API response.", instead: "json-viewer" }
  ],
  usage: `
import { Badge } from "#ui/badge"
import { DescriptionList } from "#ui/description-list"

DescriptionList(h, {
  items: [
    { term: "Order", details: "#10294" },
    { term: "Placed", details: "2 January 2026" },
    { term: "Status", details: Badge(h, { variant: "secondary" }).children("Shipped") }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. Links or buttons in the details are reached with Tab as usual.",
    "It is a `<dl>` with a `<dt>` and a `<dd>` for each item, so the browser exposes each term and its details as a pair. How much a screen reader says about the list varies: some announce a description list and its items, others read the terms and details in order.",
    "Each pair is wrapped in a `<div>`, which HTML allows inside a `<dl>`.",
    "Terms are in the muted text colour and medium weight; details in the main text colour. The difference is in weight as well as colour.",
    "Give the list a heading above it, so people know what the facts are about."
  ],
  motion: "Nothing moves.",
  responsive: "With `layout: \"columns\"`, the default, from 640px wide each term sits in a column at least 8rem wide, a third of the width, with its details in the rest. Narrower, each term sits above its details. With `\"stacked\"` the term is always above. Long details wrap.",
  aiNotes: [
    "It has no words of its own, so no `labels`: every term and its details are yours.",
    "`items` is required. Each item needs a `term`, as text, and `details`, as text or any view.",
    "Keep terms short: a word or two. Put sentences in the details.",
    "Use `layout: \"stacked\"` in a narrow column, such as a sidebar, where two columns would squeeze the details.",
    "Don't use it for data with many rows of the same shape; that is a `table`."
  ],
  related: ["table", "stat-card", "card", "badge"]
} satisfies Doc
