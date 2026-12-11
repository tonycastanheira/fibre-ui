import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { VirtualList } from "effect/ui/kit"
import { Virtualizer } from "effect/ui"
import { buttonVariants } from "#ui/button"
import { cn } from "#lib/cn"

const Viewport = Html.ref("MessageListViewport", "div")

/**
 * The scrolling element of the message list mounted with `key`. When
 * `onJump` arrives, move focus there as well as scrolling: the jump button
 * goes away once the list is at the bottom, and focus would go with it.
 *
 * ```ts
 * Jumped: ($) =>
 *   $.set({ ...$.model, jump: $.model.jump + 1 })
 *     .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
 * ```
 */
export const messageListRef = (key: string) => Viewport.at(key)

/**
 * A conversation's messages, newest at the bottom, built on the kit's
 * `VirtualList`. While the reader is at the bottom it stays there as messages
 * arrive and as a reply streams in; once they scroll up to read, it stops
 * following, and a "Jump to latest" button brings them back.
 *
 * Keep two things in your model:
 *
 * - `atEnd`, from `onScrolled`, `true` to start: whether the reader is at
 *   the bottom, which hides the jump button
 * - `jump`, a number to add one to when `onJump` arrives: each new value
 *   scrolls to the bottom once. Move focus to `messageListRef(key)` then too
 *
 * ```ts
 * MessageList(h, {
 *   key: "chat",
 *   label: "Conversation",
 *   keys: messages.map((message) => message.id),
 *   item: (index) => Message(h, messages[index]!),
 *   atEnd: model.atEnd,
 *   jump: model.jump,
 *   onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
 *   onJump: Msg.Jumped()
 * })
 * ```
 *
 * The list is a log a screen reader can browse, but it doesn't read out
 * what streams into it word by word: announce finished messages with
 * `ChatAnnouncer`. Only the messages near the visible ones are drawn, so a
 * long conversation stays quick. `estimate` is a message's height in pixels
 * until it's measured, 96 when omitted.
 */
export const MessageList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it mounts the list and names `messageListRef(key)`. */
    readonly key: string
    /** Names the conversation for a screen reader, such as "Conversation". Not shown. */
    readonly label: string
    /** Each message's id, oldest first. One item is drawn for each. */
    readonly keys: ReadonlyArray<string>
    /** Draws the message at an index into `keys`. Called only for the messages near the visible ones. */
    readonly item: (index: number) => View.Content<Msg>
    /** Whether the reader is at the bottom, from `onScrolled`. `true` to start. Hides the jump button. */
    readonly atEnd: boolean
    /** Add one on `onJump`: each new value scrolls to the bottom once. 0 to start. */
    readonly jump: number
    /** Sent as the list scrolls, with whether it's at the bottom. */
    readonly onScrolled: (atEnd: boolean) => Msg
    /** Sent when the jump button is pressed. */
    readonly onJump: Msg
    /** A message's height in pixels until it's measured. 96 by default. */
    readonly estimate?: number | undefined
    /** The jump button's words. "Jump to latest" by default. */
    readonly jumpLabel?: string | undefined
    readonly class?: string | undefined
  }
) =>
  VirtualList(h, {
    key: options.key,
    props: {
      keys: options.keys,
      itemSize: options.estimate ?? 96,
      initialCount: 20,
      // A short conversation sits at the bottom, as in a chat.
      contentAlignment: "end",
      // Within 48 pixels of the bottom counts as there, so a reader a line
      // short of it still follows the reply.
      followEnd: { threshold: 48, behavior: "smooth" },
      // A conversation opens at its newest message: jump 0 places the list at
      // the end once, on mount, and each later jump glides there.
      scrollTo: {
        target: Virtualizer.ScrollTarget.End(),
        id: options.jump,
        behavior: options.jump === 0 ? "instant" as const : "smooth" as const
      }
    },
    onEmit: { Scrolled: ({ atEnd }) => options.onScrolled(atEnd) },
    view: (list) =>
      h.div.class(cn("relative flex min-h-0 flex-col", options.class)).children(
        list
          .viewport(
            h.div.class(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain " +
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            )
          )
          .ref(messageListRef(options.key))
          .attrs({ role: "log", "aria-label": options.label, "aria-live": "off" })
          .children(
            list.list(h.div.class("flex flex-col gap-4 p-4")).children(
              list.items.map((index) =>
                list.item({ element: h.div.key(options.keys[index] ?? String(index)), index }).children(options.item(index))
              )
            )
          ),
        options.atEnd
          ? ""
          : h.button
            .class(buttonVariants({
              variant: "outline",
              size: "sm",
              class: "absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-float motion-reduce:transition-none"
            }))
            .attrs({ type: "button", "data-jump": "" })
            .on("click", options.onJump)
            .children(
              h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                h.path.attrs({
                  d: "M8 3v10M4 9l4 4 4-4",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ),
              options.jumpLabel ?? "Jump to latest"
            )
      )
  })
