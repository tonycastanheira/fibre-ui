import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * One part of a settings page: a heading and a sentence on the left, the
 * fields on the right (stacked on a phone), and an optional footer for its
 * own Save button and a note, so each part saves by itself. Pass `danger`
 * for the part that deletes things; it gets a red border and heading.
 */
export const SettingsSection = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the heading's id is this with `-title` added, and names the section. */
    readonly id: string
    /** The heading, which also names the section for a screen reader. */
    readonly title: string
    /** A sentence under the heading saying what the section is for. */
    readonly description?: View.Input<Msg> | undefined
    /** The fields. */
    readonly children: View.Input<Msg>
    /** A strip along the bottom for the section's own buttons, such as Save, and a note. */
    readonly footer?: View.Input<Msg> | undefined
    /** For a section that deletes things: a red border and a red heading. */
    readonly danger?: boolean | undefined
    /** The heading's level: 2 by default, 3 under a page heading at level 2. */
    readonly headingLevel?: 2 | 3 | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = options.headingLevel === 3 ? h.h3 : h.h2
  return h.section
    .class(cn("grid gap-6 rounded-xl border bg-card text-[13px] md:grid-cols-[minmax(0,16rem)_1fr]", options.danger === true ? "border-destructive/50" : "", options.class))
    .attr("aria-labelledby", `${options.id}-title`)
    .children(
      h.div.class("grid content-start gap-1.5 px-6 pt-6 md:pb-6").children(
        heading.class(cn("m-0 text-sm font-semibold", options.danger === true ? "text-destructive" : "")).attr("id", `${options.id}-title`).children(options.title),
        options.description === undefined ? "" : h.p.class("m-0 text-pretty text-muted-foreground").children(options.description)
      ),
      h.div.class("grid content-start").children(
        h.div.class("grid gap-4 px-6 pb-6 md:pt-6").children(options.children),
        options.footer === undefined
          ? ""
          : h.div.class("flex flex-wrap items-center justify-end gap-3 border-t bg-muted/30 px-6 py-3").children(options.footer)
      )
    )
}
