import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"

export const meta = { title: "Selecting rows", about: "In a list where the row already shows the name, each box gets an `aria-label` instead of visible text." }

const files = ["Rota March.xlsx", "Ward audit.pdf", "Induction notes.docx"]

const Message = UiSchema.TaggedEnum({ Toggled: { file: Schema.String, checked: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleCheckboxRows", model: Schema.Struct({ picked: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ picked: ["Ward audit.pdf"] }),
  update: {
    Toggled: ($, { file, checked }) => ({ picked: checked ? [...$.model.picked, file] : $.model.picked.filter((each) => each !== file) })
  },
  view: (h, model) =>
    h.ul.class("m-0 grid w-full max-w-sm list-none divide-y rounded-md border p-0 text-[13px]").children(
      ...files.map((file) =>
        h.li.key(file).class("flex items-center gap-3 px-3 py-2").children(
          Checkbox(h, {
            key: `checkbox-rows-${file}`,
            props: { checked: model.picked.includes(file) },
            onEmit: { Toggled: ({ checked }) => Message.Toggled({ file, checked }) },
            view: (checkbox) => CheckboxRoot(h, checkbox).attr("aria-label", `Select ${file}`).children(CheckboxIndicator(h, checkbox))
          }),
          h.span.class("truncate").children(file)
        )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "checkbox-rows" })
