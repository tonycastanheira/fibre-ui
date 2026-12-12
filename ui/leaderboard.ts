import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One entry: who or what, their number, and optionally a line under the name and a picture. */
export interface LeaderboardEntry {
  readonly id: string
  readonly name: string
  readonly value: number
  readonly detail?: string | undefined
  readonly image?: string | undefined
}

/** Every piece of text the leaderboard shows or says to a screen reader. */
export type LeaderboardLabels = {
  /** What a screen reader hears for an entry's place, given the rank already written for the `locale`: "Rank 1". */
  readonly rank: (options: { readonly rank: string }) => string
}

/** The English defaults. */
export const leaderboardLabels: LeaderboardLabels = {
  rank: ({ rank }) => `Rank ${rank}`
}

/**
 * A ranked list, highest first, such as top customers or pages: an ordered
 * list, so the rank is read out, with each number written and a bar showing
 * it against the top one. Ties share a rank.
 */
export const Leaderboard = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "Top customers this month". Not shown. */
    readonly label: string
    /** The entries, in any order: they are sorted highest first. Each `id` must be unique. */
    readonly entries: ReadonlyArray<LeaderboardEntry>
    /** Writes each number. A number in the `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** Replaces the leaderboard's own words, such as for another language. English by default. */
    readonly labels?: Partial<LeaderboardLabels> | undefined
    /** The language numbers and ranks are written in, as a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    /** How many to show, from the top. All of them by default. */
    readonly limit?: number | undefined
    readonly class?: string | undefined
  }
) => {
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const labels = { ...leaderboardLabels, ...options.labels }
  const sorted = [...options.entries].sort((a, b) => b.value - a.value).slice(0, options.limit ?? options.entries.length)
  const top = sorted[0]?.value ?? 0
  // Each bar's length as a share of the top value; none when the top isn't above zero.
  const share = (value: number) => top > 0 ? Math.min(1, Math.max(0, value / top)) : 0
  const rankOf = (value: number) => sorted.findIndex((entry) => entry.value === value) + 1
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.ol.attr("role", "list").class(cn("m-0 grid list-none gap-1 p-0 text-[13px]", options.class)).attr("aria-label", options.label).children(
    ...sorted.map((entry) =>
      h.li.key(entry.id).class("relative grid grid-cols-[1.5rem_auto_1fr_auto] items-center gap-3 rounded-md px-2 py-2").children(
        h.span.class("absolute inset-y-0 start-0 rounded-md bg-brand-wash").style({ width: `${share(entry.value) * 100}%` }).attr("aria-hidden", "true"),
        h.span.class("relative text-center font-semibold text-muted-foreground tabular-nums").children(
          h.span.class("sr-only").children(labels.rank({ rank: numbers.format(rankOf(entry.value)) })),
          h.span.attr("aria-hidden", "true").children(numbers.format(rankOf(entry.value)))
        ),
        entry.image === undefined
          ? h.span.class("relative grid size-7 place-items-center rounded-full bg-muted text-[11px] font-medium").attr("aria-hidden", "true")
            .children(initials(entry.name))
          : h.img.class("relative size-7 rounded-full object-cover").attrs({ src: entry.image, alt: "" }),
        h.span.class("relative grid min-w-0").children(
          h.span.class("truncate font-medium").children(entry.name),
          entry.detail === undefined ? "" : h.span.class("truncate text-xs text-muted-foreground").children(entry.detail)
        ),
        h.span.class("relative font-semibold tabular-nums").children(format(entry.value))
      )
    )
  )
}
