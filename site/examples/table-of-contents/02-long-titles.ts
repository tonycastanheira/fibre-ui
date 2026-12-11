import type { Html } from "effect/ui/html"
import { TableOfContents } from "#ui/table-of-contents"

export const meta = { title: "Long titles", about: "Long headings wrap inside the column, and `level: 3` indents a subsection under its section." }

export default <Msg>(h: Html.H<Msg>) =>
  TableOfContents(h, {
    label: "Contents of the policy",
    class: "w-56",
    items: [
      { id: "table-of-contents-long-scope", label: "Scope and who this policy applies to" },
      { id: "table-of-contents-long-roles", label: "Roles and responsibilities" },
      { id: "table-of-contents-long-managers", label: "Ward managers and deputies on every shift", level: 3 },
      { id: "table-of-contents-long-staff", label: "All clinical and support staff", level: 3 },
      { id: "table-of-contents-long-review", label: "Review" }
    ]
  })
