import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger, type CollapsibleTriggerVariant } from "#ui/collapsible"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<CollapsibleTriggerVariant> = ["row", "link"]

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean } })

const Preview = Html.component({
  name: "PlaygroundCollapsiblePreview",
  props: Schema.Struct({ variant: Schema.Literals(["row", "link"]), disabled: Schema.Boolean, label: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Collapsible(h, {
      key: "playground-collapsible",
      props: { open: model.open, disabled: h.props.disabled },
      onEmit: { Toggled: ({ open }) => Message.Toggled({ open }), Settled: () => undefined },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "w-xs max-w-full gap-1" }).children(
          CollapsibleTrigger(h, collapsible, { variant: h.props.variant }).children(h.props.label),
          CollapsiblePanel(h, collapsible)?.children(
            h.p.class("m-0 px-2.5 py-2 text-[13px] text-muted-foreground").children(
              "Orders placed before 14:00 leave the same day. Tracking arrives by email."
            )
          )
        )
    })
})

export default playground({
  name: "collapsible",
  controls: [
    { kind: "choice", name: "variant", label: "Trigger", options: variants, initial: "row" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Delivery details" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-collapsible-preview",
      props: {
        variant: values.text("variant") === "link" ? "link" : "row",
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const props = options({ open: "__open__", disabled: values.on("disabled") }).replace(`"__open__"`, "model.open")
    const trigger = options({ variant: values.text("variant") }, { variant: "row" })
    return `Collapsible(h, {
  key: "delivery",
  props: ${props},
  onEmit: { Toggled: ({ open }) => Msg.Toggled({ open }), Settled: () => undefined },
  view: (collapsible) =>
    CollapsibleRoot(h, collapsible).children(
      CollapsibleTrigger(h, collapsible${trigger === "" ? "" : `, ${trigger}`}).children(${JSON.stringify(values.text("label"))}),
      CollapsiblePanel(h, collapsible)?.children(h.p.children("Orders placed before 14:00 leave the same day."))
    )
})`
  }
})
