import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One release: its version, date, an optional title, and what changed, as markup or a list. */
export interface Release<Msg> {
  readonly version: string
  /** `YYYY-MM-DD`, for the `<time>` element. */
  readonly date: string
  readonly dateLabel?: string | undefined
  readonly title?: string | undefined
  readonly changes: View.Input<Msg> | ReadonlyArray<{ readonly kind: "added" | "changed" | "fixed" | "removed"; readonly text: string }>
}

/** The word shown on each kind of change. Pass your own to translate them. */
export type ChangelogLabels = {
  readonly added: string
  readonly changed: string
  readonly fixed: string
  readonly removed: string
}

/** The English defaults. */
export const changelogLabels: ChangelogLabels = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed"
}

type Change = { readonly kind: keyof typeof kinds; readonly text: string }

const kinds = {
  added: "bg-success/10 text-foreground",
  changed: "bg-brand-wash text-foreground",
  fixed: "bg-warning/10 text-foreground",
  removed: "bg-destructive/10 text-foreground"
} as const

// A list of changes, not markup: an array whose every item is a plain `{ kind, text }`. Markup nodes carry a `_tag`.
const isChangeList = (changes: unknown): changes is ReadonlyArray<Change> =>
  Array.isArray(changes) && changes.length > 0 && changes.every((change: unknown) =>
    typeof change === "object" && change !== null && !Array.isArray(change) && !("_tag" in change) &&
    "kind" in change && typeof change.kind === "string" && Object.hasOwn(kinds, change.kind) &&
    "text" in change && typeof change.text === "string"
  )

/**
 * Releases down a timeline: each an `article` headed by its version, with
 * its date in a `<time>`, and an anchor (`#v1-2-0`) to link to. Changes can
 * be a list tagged Added, Changed, Fixed or Removed (the words are shown,
 * not only a colour) or any markup, such as rendered Markdown.
 */
export const Changelog = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The releases, newest first. Each version must be unique: it is the key and the anchor. */
    readonly releases: ReadonlyArray<Release<Msg>>
    /** The level of each version's heading: 2 by default, 3 under a page heading at level 2. */
    readonly headingLevel?: 2 | 3 | undefined
    /** Your own words for the kinds of change, such as a translation. */
    readonly labels?: Partial<ChangelogLabels> | undefined
    /** Writes each date for this language, a BCP 47 tag such as "pt-BR", where a release has no `dateLabel`. Without it the `YYYY-MM-DD` date is shown. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = options.headingLevel === 3 ? h.h3 : h.h2
  const labels = { ...changelogLabels, ...options.labels }
  const locale = options.locale
  const dateOf = (release: Release<Msg>) => {
    if (release.dateLabel !== undefined) return release.dateLabel
    const date = new Date(`${release.date}T00:00:00Z`)
    // A date that isn't `YYYY-MM-DD` is shown as given, rather than thrown on by `Intl`.
    return locale === undefined || Number.isNaN(date.getTime())
      ? release.date
      : new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date)
  }
  const anchor = (version: string) => `v${version.replace(/^v/, "").replaceAll(".", "-")}`
  return h.div.class(cn("grid gap-10", options.class)).children(
    ...options.releases.map((release) =>
      h.article.key(release.version).attr("id", anchor(release.version)).class("grid gap-3 text-[13px] md:grid-cols-[10rem_1fr] md:gap-8").children(
        h.div.class("grid content-start gap-1 md:sticky md:top-24").children(
          heading.class("m-0 font-mono text-sm font-semibold").children(
            h.a.class("inline-flex min-h-6 items-center text-inherit no-underline hover:underline").attr("href", `#${anchor(release.version)}`).children(release.version)
          ),
          h.time.class("text-muted-foreground").attr("datetime", release.date).children(dateOf(release))
        ),
        h.div.class("grid content-start gap-3 border-s ps-6").children(
          release.title === undefined ? "" : h.p.class("m-0 text-base font-semibold").children(release.title),
          isChangeList(release.changes)
            ? h.ul.attr("role", "list").class("m-0 grid list-none gap-2 p-0").children(
              ...release.changes.map((change, index) =>
                h.li.key(String(index)).class("flex items-start gap-2").children(
                  h.span.class(cn("mt-px shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium", kinds[change.kind])).children(labels[change.kind]),
                  h.span.children(change.text)
                )
              )
            )
            : h.div.children(release.changes as View.Input<Msg>)
        )
      )
    )
  )
}
