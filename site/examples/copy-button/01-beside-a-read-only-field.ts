import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"
import { Input, InputGroup } from "#ui/input"

export const meta = { title: "Beside a read-only field", about: "An invite link people can read and copy. `title` repeats the label as a tooltip on the icon." }

const link = "https://example.com/invite/ward-4"

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-sm gap-1.5 text-[13px]").children(
    h.label.class("font-medium").attr("for", "copy-button-invite").children("Invite link"),
    InputGroup(h, { class: "pe-1" }).children(
      Input(h, { props: { value: link } }).attrs({ id: "copy-button-invite", readonly: "" }),
      CopyButton(h, { key: "copy-button-invite", props: { text: link, label: "Copy the invite link", title: "Copy the invite link" } })
    )
  )
