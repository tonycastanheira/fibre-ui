import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One kind of notification, and a word for each way it can arrive. */
export interface NotificationTopic {
  readonly id: string
  readonly label: string
  readonly description?: string | undefined
}

/** Every piece of text the table shows or says to a screen reader. */
export type NotificationSettingsLabels = {
  /** Heads the column of topics. */
  readonly topics: string
  /** Names a checkbox from its topic's `label` and its channel's `by`, such as "Comments by email". */
  readonly checkbox: (options: { readonly topic: string; readonly by: string }) => string
}

/** The English defaults. */
export const notificationSettingsLabels: NotificationSettingsLabels = {
  topics: "Notify me about",
  checkbox: ({ by, topic }) => `${topic} ${by}`
}

/**
 * Which notifications go where: a table with a row per topic and a column
 * per channel (email, push, in the app), a native checkbox in each cell. The
 * checkbox's name is the topic and channel together ("Comments by email"),
 * so it makes sense on its own. The table scrolls sideways in a named box
 * that takes focus, when it is wider than its space. The app keeps `value`
 * as topic → channels.
 */
export const NotificationSettings = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the table, and the box it scrolls in, for a screen reader, such as "Notifications by channel". Not shown. */
    readonly caption: string
    /** The rows: one per kind of notification. */
    readonly topics: ReadonlyArray<NotificationTopic>
    /**
     * The columns: `label` heads the column, such as "Email", and `by` ends each
     * checkbox's name, such as "by email", so it reads "Comments by email".
     */
    readonly channels: ReadonlyArray<{ readonly id: string; readonly label: string; readonly by: string }>
    /** What is on: for each topic's `id`, the `id`s of its channels that are ticked. */
    readonly value: Readonly<Record<string, ReadonlyArray<string>>>
    /** Sent when a checkbox changes, with the topic, the channel, and whether it is now on. */
    readonly onToggle: (change: { readonly topic: string; readonly channel: string; readonly on: boolean }) => Msg
    /** Heads the column of topics, the same as `labels.topics`, which it wins over. Kept so existing callers still compile. */
    readonly topicsLabel?: string | undefined
    /** The table's own words, to translate them. Each falls back to its English default in `notificationSettingsLabels`. */
    readonly labels?: Partial<NotificationSettingsLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...notificationSettingsLabels, ...options.labels }
  // On a narrow screen the table scrolls sideways in this box, so it's a named Tab stop a keyboard can scroll.
  return h.div.class(cn("overflow-x-auto rounded-sm", options.class)).attrs({ role: "region", "aria-label": options.caption, tabindex: "0" }).children(
    h.table.class("w-full border-collapse text-[13px]").children(
      h.caption.class("sr-only").children(options.caption),
      h.thead.children(
        h.tr.class("border-b").children(
          h.th.attr("scope", "col").class("py-2 pe-4 text-start font-medium text-muted-foreground").children(options.topicsLabel ?? labels.topics),
          ...options.channels.map((channel) => h.th.attr("scope", "col").class("w-20 px-2 py-2 text-center font-medium text-muted-foreground").children(channel.label))
        )
      ),
      h.tbody.children(
        ...options.topics.map((topic) =>
          h.tr.key(topic.id).class("border-b last:border-b-0").children(
            h.th.attr("scope", "row").class("py-3 pe-4 text-start font-normal").children(
              h.span.class("grid gap-0.5").children(
                h.span.class("font-medium").children(topic.label),
                topic.description === undefined ? "" : h.span.class("text-muted-foreground").children(topic.description)
              )
            ),
            ...options.channels.map((channel) => {
              const on = (options.value[topic.id] ?? []).includes(channel.id)
              return h.td.class("px-2 py-3 text-center").children(
                // A 16px box to look at, with a 32px area to hit (WCAG 2.5.8): a press on the label around it ticks it.
                h.label.class("relative inline-flex align-middle after:absolute after:-inset-2").children(
                  h.input
                    .class("size-4 accent-brand")
                    .attrs({ type: "checkbox", "aria-label": labels.checkbox({ topic: topic.label, by: channel.by }), name: `${topic.id}.${channel.id}` })
                    .prop("checked", on)
                    .on("change", () => options.onToggle({ topic: topic.id, channel: channel.id, on: !on }))
                )
              )
            })
          )
        )
      )
    )
  )
}
