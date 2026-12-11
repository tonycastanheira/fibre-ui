import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Positioning, Tooltip } from "effect/ui/kit"
import { Upload } from "lucide"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { TooltipArrow, TooltipPopup, TooltipPositioner, TooltipShortcut, type TooltipVariant } from "#ui/tooltip"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<TooltipVariant> = ["default", "rich"]
const sides: ReadonlyArray<Positioning.Side> = ["top", "bottom", "left", "right"]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "PlaygroundTooltip",
  props: Schema.Struct({
    variant: Schema.Literals(["default", "rich"]),
    side: Positioning.Side,
    arrow: Schema.Boolean,
    shortcut: Schema.Boolean,
    text: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open, side: h.props.side, sideOffset: h.props.arrow ? 8 : 4 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false })
      },
      view: (tooltip) =>
        h.div.children(
          tooltip.trigger(h.button.class(buttonVariants({ variant: "outline", size: "icon" })).attr("aria-label", h.props.text)).children(
            Icon(h, { icon: Upload })
          ),
          TooltipPositioner(h, tooltip).children(
            TooltipPopup(h, tooltip, { variant: h.props.variant }).children(
              h.props.arrow ? TooltipArrow(h, tooltip) : null,
              h.props.text,
              h.props.shortcut ? TooltipShortcut(h).children("⌘U") : null
            )
          )
        )
    })
})

export default playground({
  name: "tooltip",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "side", label: "Side", options: sides, initial: "top" },
    { kind: "toggle", name: "arrow", label: "Arrow", initial: true },
    { kind: "toggle", name: "shortcut", label: "Shortcut", initial: false },
    { kind: "text", name: "text", label: "Text", initial: "Upload a file" }
  ],
  render: (h, values) =>
    h.div.class("grid justify-items-center gap-3").children(
      Demo(h, {
        key: "playground-tooltip",
        props: {
          variant: variants.find((each) => each === values.text("variant")) ?? "default",
          side: sides.find((each) => each === values.text("side")) ?? "top",
          arrow: values.on("arrow"),
          shortcut: values.on("shortcut"),
          text: values.text("text")
        }
      }),
      h.p.class("m-0 text-xs text-muted-foreground").children("Hover or focus the button.")
    ),
  code: (values) => {
    const props = options({ side: values.text("side"), sideOffset: values.on("arrow") ? 8 : 4 }, { side: "top" })
    const popup = options({ variant: values.text("variant") }, { variant: "default" })
    const text = JSON.stringify(values.text("text"))
    const children = [
      values.on("arrow") ? "TooltipArrow(h, tooltip)" : "",
      text,
      values.on("shortcut") ? `TooltipShortcut(h).children("⌘U")` : ""
    ].filter((part) => part !== "").join(", ")
    return `Tooltip(h, {
  props: { open: model.open, ${props.slice(2, -2)} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false })
  },
  view: (tooltip) =>
    h.div.children(
      tooltip.trigger(h.button.class(buttonVariants({ variant: "outline", size: "icon" })).attr("aria-label", ${text})).children(Icon(h, { icon: Upload })),
      TooltipPositioner(h, tooltip).children(
        TooltipPopup(h, tooltip${popup === "" ? "" : `, ${popup}`}).children(${children})
      )
    )
})`
  }
})
