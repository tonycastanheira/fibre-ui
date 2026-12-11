import type { Html } from "effect/ui/html"
import { Markdown } from "#ui/markdown"

export const meta = { title: "Headings under the page's", about: "`headingOffset: 3` makes a reply's `#` an `h4`, so it fits under the page's own headings and keeps its size." }

const source = `# Handover, ward 4

Three patients to watch overnight.

## Medication

Bed 12's antibiotics move to 22:00.`

export default <Msg>(h: Html.H<Msg>) => Markdown(h, { key: "example-md-headings", source, headingOffset: 3, class: "w-full max-w-lg text-[14px]" })
