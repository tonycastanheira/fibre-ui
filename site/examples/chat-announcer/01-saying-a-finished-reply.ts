import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ChatAnnouncer } from "#ui/chat-announcer"

export const meta = { title: "Saying a finished reply", about: "Mount it once and change its `text`. It draws nothing: the line under the button shows what a screen reader hears." }

const Msg = UiSchema.TaggedEnum({ Finished: {} })

const Demo = Html.component({
  name: "ExampleChatAnnouncerReply",
  model: Schema.Struct({ replies: Schema.Number, announced: Schema.optionalKey(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ replies: 0 }),
  update: {
    Finished: ($) => ({ replies: $.model.replies + 1, announced: `Reply ${$.model.replies + 1}: the December rota is ready.` })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3 text-[13px]").children(
      Button(h, { variant: "outline", onPress: Msg.Finished() }).children("Finish a reply"),
      h.p.class("m-0 text-muted-foreground").children(`Heard: ${model.announced ?? "nothing yet"}`),
      ChatAnnouncer(h, { text: model.announced })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "chat-announcer-reply" })
