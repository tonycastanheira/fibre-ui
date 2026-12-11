import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One line of a diff: kept, added or removed, with its line numbers before and after. */
export interface DiffLine {
  readonly kind: "same" | "added" | "removed"
  readonly text: string
  readonly before?: number | undefined
  readonly after?: number | undefined
}

/**
 * The lines that changed between two texts, by the longest common run of
 * lines (the usual way a diff is worked out), removals before additions. Fine for a file or a reply;
 * for texts of thousands of lines, work the diff out on a server.
 */
export const diffLines = (options: { readonly before: string; readonly after: string }): ReadonlyArray<DiffLine> => {
  // An empty text has no lines, not one empty line: a new file is all added.
  const a = options.before === "" ? [] : options.before.split("\n")
  const b = options.after === "" ? [] : options.after.split("\n")
  // lengths[i][j]: the longest common run of lines from a[i] and b[j] on.
  const lengths = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lengths[i]![j] = a[i] === b[j] ? lengths[i + 1]![j + 1]! + 1 : Math.max(lengths[i + 1]![j]!, lengths[i]![j + 1]!)
    }
  }
  const walk = (i: number, j: number, out: Array<DiffLine>): ReadonlyArray<DiffLine> => {
    // A loop rather than recursion: a long file would overflow the stack.
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) {
        out.push({ kind: "same", text: a[i]!, before: i + 1, after: j + 1 })
        i++
        j++
      } else if (j < b.length && (i >= a.length || lengths[i]![j + 1]! > lengths[i + 1]![j]!)) {
        out.push({ kind: "added", text: b[j]!, after: j + 1 })
        j++
      } else {
        out.push({ kind: "removed", text: a[i]!, before: i + 1 })
        i++
      }
    }
    return out
  }
  return walk(0, 0, [])
}

/** Every piece of text the viewer says to a screen reader. Pass any of them as `labels` to translate it. */
export type DiffViewerLabels = {
  /** Said before an added line. */
  readonly added: string
  /** Said before a removed line. */
  readonly removed: string
  /** The header of the old line numbers' column. */
  readonly before: string
  /** The header of the new line numbers' column. */
  readonly after: string
  /** Names the box the lines scroll in. Without it, the `title` names the box, else "Changes". */
  readonly region: string
}

/** The English defaults. `region` here is the name used when there's no `title`. */
export const diffViewerLabels: DiffViewerLabels = {
  added: "Added",
  removed: "Removed",
  before: "Old line",
  after: "New line",
  region: "Changes"
}

const marks = { same: " ", added: "+", removed: "−" } as const

/**
 * Two versions of a text with the changes marked, one under the other: a
 * removed line in red with "−", an added one in green with "+", and both
 * line numbers. Each changed line also says "Added" or "Removed" to a screen
 * reader, so colour and symbol are never the only signs. The line-number
 * columns have hidden headers, and the lines scroll sideways in a box
 * keyboard users can focus.
 */
export const DiffViewer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The text as it was. Lines are split on `\n`. */
    readonly before: string
    /** The text as it is now. */
    readonly after: string
    /** Shown at the top, such as a file name, beside the counts of lines added and removed. */
    readonly title?: string | undefined
    /**
     * Words a screen reader hears, none of them shown: before a changed line,
     * "Added" and "Removed"; the line-number columns' headers, "Old line" and
     * "New line"; and the name of the box the lines scroll in, the `title`,
     * else "Changes".
     */
    readonly labels?: Partial<DiffViewerLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...diffViewerLabels, ...options.labels }
  const lines = diffLines(options)
  const added = lines.filter((line) => line.kind === "added").length
  const removed = lines.filter((line) => line.kind === "removed").length
  return h.figure.class(cn("m-0 w-full overflow-hidden rounded-lg border bg-card text-xs", options.class)).children(
    h.figcaption.class("flex items-center justify-between gap-3 border-b px-3 py-2 font-mono").children(
      h.span.children(options.title ?? ""),
      h.span.class("tabular-nums").children(
        h.span.class("text-success").children(`+${added}`),
        " ",
        h.span.class("text-destructive").children(`−${removed}`)
      )
    ),
    // A named, focusable region, so keyboard users can scroll long lines with the arrow keys.
    // The outline is drawn inside, as the figure clips what is outside.
    h.div.class("overflow-x-auto focus-visible:-outline-offset-2").attrs({
      role: "region",
      "aria-label": options.labels?.region ?? (options.title === undefined || options.title === "" ? labels.region : options.title),
      tabindex: "0"
    }).children(
      h.table.class("w-full border-collapse font-mono leading-5").children(
        // Headers for a screen reader only: the row takes no height.
        h.thead.children(
          h.tr.children(
            h.th.attr("scope", "col").class("p-0").children(h.span.class("sr-only").children(labels.before)),
            h.th.attr("scope", "col").class("p-0").children(h.span.class("sr-only").children(labels.after)),
            h.td.class("p-0"),
            h.td.class("p-0")
          )
        ),
        h.tbody.children(
          ...lines.map((line, index) =>
            h.tr.key(String(index)).class(
              line.kind === "added" ? "bg-success/10" : line.kind === "removed" ? "bg-destructive/10" : ""
            ).attr("data-kind", line.kind).children(
              h.td.class("w-10 px-2 text-end text-muted-foreground select-none").children(line.before === undefined ? "" : String(line.before)),
              h.td.class("w-10 px-2 text-end text-muted-foreground select-none").children(line.after === undefined ? "" : String(line.after)),
              h.td.class("w-4 text-center select-none").attr("aria-hidden", "true").children(marks[line.kind]),
              h.td.class("w-full pe-3 whitespace-pre").children(
                line.kind === "same"
                  ? ""
                  : h.span.class("sr-only").children(
                    `${line.kind === "added" ? labels.added : labels.removed}: `
                  ),
                line.text
              )
            )
          )
        )
      )
    )
  )
}
