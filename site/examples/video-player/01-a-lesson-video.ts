import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { VideoPlayer } from "#ui/video-player"
import english from "../../assets/hand-hygiene.en.vtt?url&no-inline"
import portuguese from "../../assets/hand-hygiene.pt-BR.vtt?url&no-inline"
import poster from "../../assets/hand-hygiene-poster.webp?url&no-inline"

export const meta = {
  title: "A lesson video",
  about: "An HLS stream with captions in two languages and a transcript. `Progress` says how much has been watched, so the lesson can count as done; skipping ahead doesn't count."
}

// An HLS stream is a playlist that names its segments by relative path, so it
// is served as it is, from the site's own folder, not through the bundler.
const stream = "../media/hand-hygiene/index.m3u8"

const Message = UiSchema.TaggedEnum({ Watched: { watched: Schema.Number }, Finished: {}, Failed: {} })

const Demo = Html.component({
  name: "ExampleVideoLesson",
  model: Schema.Struct({ watched: Schema.Number, finished: Schema.Boolean, failed: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ watched: 0, finished: false, failed: false }),
  update: {
    // Keep the most ever watched: a later report never takes it back.
    Watched: ($, { watched }) => ({ ...$.model, watched: Math.max($.model.watched, watched) }),
    Finished: ($) => ({ ...$.model, finished: true }),
    Failed: ($) => ({ ...$.model, failed: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-2").children(
      VideoPlayer(h, {
        key: "video-lesson",
        props: {
          src: stream,
          title: "Hand hygiene",
          poster,
          captions: [
            { src: english, language: "en", label: "English" },
            { src: portuguese, language: "pt-BR", label: "Português" }
          ],
          transcript: [
            { start: 0, end: 2, text: "Clean your hands before you touch a patient." },
            { start: 2, end: 4, text: "Clean them again before a clean or aseptic task." },
            { start: 4, end: 6, text: "And after any risk of contact with body fluids." },
            { start: 6, end: 8, text: "Last, clean them when you leave the patient's bedside." }
          ],
          reportEvery: 2
        },
        onEmit: {
          Progress: ({ watched }) => Message.Watched({ watched }),
          Ended: () => Message.Finished(),
          Failed: () => Message.Failed()
        }
      }),
      h.p.attr("data-video-watched", "").class("m-0 text-[13px] text-muted-foreground tabular-nums").children(
        model.failed
          ? "The video couldn't be played."
          : `Watched ${new Intl.NumberFormat("en", { style: "percent" }).format(model.watched)}${model.finished ? ", to the end" : ""}`
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "video-lesson" })
