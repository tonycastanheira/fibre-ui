import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"
import { PreviewCardArrow, PreviewCardLink, PreviewCardMeta, PreviewCardPopup, PreviewCardPositioner } from "#ui/preview-card"

export const meta = { title: "A profile preview", about: "A mention that previews who it is: initials, role and team. The link still goes to the profile when the card never opens, as on touch." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExamplePreviewCardProfile",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    PreviewCard(h, {
      props: { open: model.open, side: "top", sideOffset: 10 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          h.p.class("m-0 text-[13px] text-muted-foreground").children(
            "Assigned to ",
            PreviewCardLink(h, previewCard, { href: "#profile-priya" }).children("Priya"),
            " for review."
          ),
          previewCard.portal(h.div)?.children(
            PreviewCardPositioner(h, previewCard).children(
              PreviewCardPopup(h, previewCard).children(
                PreviewCardArrow(h, previewCard),
                h.div.class("flex items-center gap-3").children(
                  h.span.class("flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-soft-foreground").attr("aria-hidden", "true").children("P"),
                  h.div.class("grid").children(
                    h.strong.class("text-sm").children("Priya"),
                    h.span.class("text-[13px]").children("Charge nurse, Cardiology")
                  )
                ),
                PreviewCardMeta(h).children("On shift until 19:00")
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "preview-card-profile" })
