import type { Html } from "effect/ui/html"

/**
 * A live region a screen reader reads politely, between whatever the person
 * is doing: `ChatAnnouncer(h, { text: model.announced })`. It draws nothing on
 * screen.
 *
 * Put it on the page once, from the start, and change its `text`: a live
 * region added at the moment it speaks is often not read. Set `text` from
 * `Run.announcement`, which says a reply once it has finished streaming, and
 * when the run waits for the person, fails or stops.
 */
export const ChatAnnouncer = <Msg>(h: Html.H<Msg>, options: {
    /** What to say. A screen reader reads it when it changes; the same text again, or `undefined`, says nothing. */
    readonly text: string | undefined
  }) =>
  h.div
    .class("sr-only")
    .attrs({ role: "status", "aria-live": "polite", "aria-atomic": "true", "data-chat-announcer": "" })
    .children(options.text ?? "")
