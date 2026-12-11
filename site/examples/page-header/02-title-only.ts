import type { Html } from "effect/ui/html"
import { PageHeader } from "#ui/page-header"

export const meta = { title: "Title only", about: "Every part but `title` is optional, for a simple page." }

export default <Msg>(h: Html.H<Msg>) => PageHeader(h, { level: 2, title: "Settings", class: "w-full" })
