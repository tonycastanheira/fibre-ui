import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"
import { PreviewCardLink, PreviewCardMeta, PreviewCardPopup, PreviewCardPositioner, PreviewCardViewport } from "#ui/preview-card"

export const meta = { title: "One card for several links", about: "Give each link an `id` and store the one in `RequestedOpen` as `triggerId`. Moving between links moves the card, and `PreviewCardViewport` fades the content across." }

const files = [
  { id: "preview-card-several-budget", name: "Budget 2027.xlsx", about: "Draft figures for the next financial year.", meta: "Finance · 214 KB" },
  { id: "preview-card-several-rota", name: "January rota.pdf", about: "Shifts for every ward, signed off by the matrons.", meta: "Staffing · 88 KB" }
]

const Message = UiSchema.TaggedEnum({ Opened: { triggerId: Schema.NullOr(Schema.String) }, Closed: {} })

const Demo = Html.component({
  name: "ExamplePreviewCardSeveral",
  model: Schema.Struct({ open: Schema.Boolean, triggerId: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, triggerId: null }),
  update: {
    Opened: (_, { triggerId }) => ({ open: true, triggerId }),
    Closed: ($) => $.evolve({ open: false })
  },
  view: (h, model) => {
    const file = files.find((each) => each.id === model.triggerId)
    return PreviewCard(h, {
      props: { open: model.open, triggerId: model.triggerId, sideOffset: 6 },
      onEmit: {
        RequestedOpen: ({ triggerId }) => Message.Opened({ triggerId }),
        RequestedClose: () => Message.Closed(),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          h.p.class("m-0 max-w-sm text-[13px] leading-relaxed text-muted-foreground").children(
            "Attached: ",
            ...files.flatMap((each, index) => [
              index === 0 ? "" : " and ",
              PreviewCardLink(h, previewCard, { href: `#${each.id}`, id: each.id }).children(each.name)
            ]),
            "."
          ),
          previewCard.portal(h.div)?.children(
            PreviewCardPositioner(h, previewCard).children(
              PreviewCardPopup(h, previewCard, { size: "sm" }).children(
                PreviewCardViewport(h, previewCard).children(
                  file === undefined
                    ? null
                    : h.div.key(file.id).class("grid gap-1").children(
                      h.strong.class("text-sm").children(file.name),
                      h.p.class("m-0 text-[13px]").children(file.about),
                      PreviewCardMeta(h).children(file.meta)
                    )
                )
              )
            )
          )
        )
    })
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "preview-card-several" })
