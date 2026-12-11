import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import { Button } from "#ui/button"
import { ChatAnnouncer } from "#ui/chat-announcer"

export const meta = { title: "From `Run.announcement`", about: "Compare the run before and after each event: `Run.announcement` says when it stops, fails or waits, never word by word." }

const Msg = UiSchema.TaggedEnum({ Stopped: {} })

const working: Run.Run = { ...Run.initial, status: "working" }

const Demo = Html.component({
  name: "ExampleChatAnnouncerRun",
  model: Schema.Struct({ run: Run.Run, announced: Schema.optionalKey(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ run: working }),
  update: {
    Stopped: ($) => {
      const run = Run.apply($.model.run, { type: "RUN_FINISHED", threadId: "t", runId: "r", outcome: { type: "cancelled" } })
      const said = Run.announcement({ before: $.model.run, after: run })
      return { run, ...(said === undefined ? {} : { announced: said }) }
    }
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3 text-[13px]").children(
      Button(h, { variant: "outline", onPress: Msg.Stopped(), props: { disabled: model.run.status !== "working" } }).children("Stop the agent"),
      h.p.class("m-0 text-muted-foreground").children(`Heard: ${model.announced ?? "nothing yet"}`),
      ChatAnnouncer(h, { text: model.announced })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "chat-announcer-run" })
