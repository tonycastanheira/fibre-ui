import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Positioning, PreviewCard } from "effect/ui/kit"
import {
  PreviewCardArrow,
  PreviewCardLink,
  PreviewCardMeta,
  PreviewCardPopup,
  PreviewCardPositioner,
  type PreviewCardSize
} from "#ui/preview-card"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<PreviewCardSize> = ["sm", "default"]
const sides: ReadonlyArray<Positioning.Side> = ["top", "bottom", "left", "right"]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "PlaygroundPreviewCard",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default"]),
    side: Positioning.Side,
    arrow: Schema.Boolean,
    link: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    PreviewCard(h, {
      props: { open: model.open, side: h.props.side, sideOffset: h.props.arrow ? 10 : 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          h.p.class("m-0 max-w-sm text-[13px] leading-relaxed text-muted-foreground").children(
            "Handover follows the ",
            PreviewCardLink(h, previewCard, { href: "#playground-preview-card" }).children(h.props.link),
            " agreed last spring."
          ),
          previewCard.portal(h.div)?.children(
            PreviewCardPositioner(h, previewCard).children(
              PreviewCardPopup(h, previewCard, { size: h.props.size }).children(
                h.props.arrow ? PreviewCardArrow(h, previewCard) : null,
                h.strong.class("text-sm").children(h.props.link),
                h.p.class("m-0 text-[13px]").children("Who hands over to whom at each shift change, and what the note must cover."),
                PreviewCardMeta(h).children("Updated 3 days ago")
              )
            )
          )
        )
    })
})

export default playground({
  name: "preview-card",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "side", label: "Side", options: sides, initial: "bottom" },
    { kind: "toggle", name: "arrow", label: "Arrow", initial: true },
    { kind: "text", name: "link", label: "Link text", initial: "Ward handover policy" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-preview-card",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        side: sides.find((each) => each === values.text("side")) ?? "bottom",
        arrow: values.on("arrow"),
        link: values.text("link")
      }
    }),
  code: (values) => {
    const props = options({ side: values.text("side"), sideOffset: values.on("arrow") ? 10 : 6 }, { side: "bottom" })
    const popup = options({ size: values.text("size") }, { size: "default" })
    const link = JSON.stringify(values.text("link"))
    return `PreviewCard(h, {
  props: { open: model.open, ${props.slice(2, -2)} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined
  },
  view: (previewCard) =>
    h.div.children(
      PreviewCardLink(h, previewCard, { href: "/policies/handover" }).children(${link}),
      previewCard.portal(h.div)?.children(
        PreviewCardPositioner(h, previewCard).children(
          PreviewCardPopup(h, previewCard${popup === "" ? "" : `, ${popup}`}).children(${values.on("arrow") ? `
            PreviewCardArrow(h, previewCard),` : ""}
            h.strong.children(${link}),
            h.p.children("Who hands over to whom at each shift change, and what the note must cover."),
            PreviewCardMeta(h).children("Updated 3 days ago")
          )
        )
      )
    )
})`
  }
})
