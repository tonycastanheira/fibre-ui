import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"

export const meta = { title: "Looks and sizes", about: "`variant` and `size` take the button's values. `showLabel` puts the words beside the icon, and they change to \"Copied\"." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-3").children(
    CopyButton(h, { key: "copy-button-default", props: { text: "INV-10294", label: "Copy the invoice number", showLabel: true, variant: "default", size: "default" } }),
    CopyButton(h, { key: "copy-button-secondary", props: { text: "INV-10294", label: "Copy", showLabel: true, variant: "secondary" } }),
    CopyButton(h, { key: "copy-button-outline", props: { text: "INV-10294", label: "Copy the invoice number", variant: "outline", size: "icon" } })
  )
