import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import { ToolbarButton, type ToolbarButtonSize, ToolbarGroup, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { options, playground } from "../playground.ts"

const sizes = ["icon", "text"] as const satisfies ReadonlyArray<ToolbarButtonSize>
const orientations = ["horizontal", "vertical"] as const

const marks = [
  { value: "bold", label: "Bold", mark: "B", class: "font-bold" },
  { value: "italic", label: "Italic", mark: "I", class: "italic" },
  { value: "underline", label: "Underline", mark: "U", class: "underline" }
] as const

const Message = UiSchema.TaggedEnum({ Toggled: { value: Schema.String } })

const Preview = Html.component({
  name: "PlaygroundToolbarPreview",
  props: Schema.Struct({ size: Schema.Literals(sizes), orientation: Schema.Literals(orientations), disabled: Schema.Boolean, label: Schema.String }),
  model: Schema.Struct({ on: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ on: ["bold"] }),
  update: {
    Toggled: ($, { value }) => ({ on: $.model.on.includes(value) ? $.model.on.filter((each) => each !== value) : [...$.model.on, value] })
  },
  view: (h, model) =>
    Toolbar(h, {
      key: "playground-toolbar",
      props: {
        orientation: h.props.orientation,
        disabled: h.props.disabled,
        items: [...marks.map(({ value }) => ({ value, group: "marks" })), { value: "clear" }],
        groups: [{ value: "marks" }]
      },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar, { label: h.props.label }).children(
          ToolbarGroup(h, toolbar, { value: "marks", label: "Text style" }).children(
            ...marks.map((mark) => {
              const pressed = model.on.includes(mark.value)
              const icon = h.props.size === "icon"
              return ToolbarButton(h, toolbar, { value: mark.value, size: h.props.size, label: icon ? mark.label : undefined, class: icon ? mark.class : undefined })
                .attrs({ "aria-pressed": pressed ? "true" : "false", "data-pressed": pressed ? "" : undefined })
                .on("click", Message.Toggled({ value: mark.value }))
                .children(icon ? mark.mark : mark.label)
            })
          ),
          ToolbarSeparator(h, toolbar),
          ToolbarButton(h, toolbar, { value: "clear", size: "text" }).children("Clear")
        )
    })
})

export default playground({
  name: "toolbar",
  controls: [
    { kind: "choice", name: "size", label: "Button size", options: sizes, initial: "icon" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Toolbar name", initial: "Formatting" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-toolbar-preview",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "icon",
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const icon = values.text("size") === "icon"
    const props = options({ items: "__items__", groups: "__groups__", orientation: values.text("orientation"), disabled: values.on("disabled") }, { orientation: "horizontal" })
      .replace(`"__items__"`, `[...marks.map(({ value }) => ({ value, group: "marks" })), { value: "clear" }]`)
      .replace(`"__groups__"`, `[{ value: "marks" }]`)
    const button = icon
      ? `ToolbarButton(h, toolbar, { value: mark.value, label: mark.label, class: mark.class })`
      : `ToolbarButton(h, toolbar, { value: mark.value, size: "text" })`
    return `Toolbar(h, {
  props: ${props},
  view: (toolbar) =>
    ToolbarRoot(h, toolbar, { label: ${JSON.stringify(values.text("label"))} }).children(
      ToolbarGroup(h, toolbar, { value: "marks", label: "Text style" }).children(
        ...marks.map((mark) =>
          ${button}
            .attrs({ "aria-pressed": model.on.includes(mark.value) ? "true" : "false", "data-pressed": model.on.includes(mark.value) ? "" : undefined })
            .on("click", Msg.Toggled({ value: mark.value }))
            .children(${icon ? "mark.mark" : "mark.label"})
        )
      ),
      ToolbarSeparator(h, toolbar),
      ToolbarButton(h, toolbar, { value: "clear", size: "text" }).children("Clear")
    )
})`
  }
})
