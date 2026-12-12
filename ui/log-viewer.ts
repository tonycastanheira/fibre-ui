import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** How serious a line is. */
export type LogLevel = "debug" | "info" | "warn" | "error"

/** One line of a log: when, how serious, and what it says. */
export interface LogLine {
  /** Shown as it is when a string; a `Date` is written as a time in the viewer's `locale`, and an invalid one is left blank. */
  readonly time: string | Date
  readonly level: LogLevel
  readonly message: string
}

const levelClass = {
  debug: "text-muted-foreground",
  info: "text-brand",
  warn: "text-warning",
  error: "text-destructive"
} as const

/** Every piece of text the log viewer shows or says to a screen reader. */
export type LogViewerLabels = {
  /** Shown when no line is left to show. */
  readonly empty: string
  /** Each level's word, shown on its lines so a level never shows by colour alone. */
  readonly levels: { readonly [level in LogLevel]: string }
}

/** The English defaults. */
export const logViewerLabels: LogViewerLabels = {
  empty: "Nothing to show",
  levels: { debug: "debug", info: "info", warn: "warn", error: "error" }
}

/**
 * Lines of a log in a scrolling, focusable box: the time, the level as a
 * word (never only a colour), and the message, which wraps unless `wrap` is
 * off. Pass `levels` to show only some. It's a list, not a live region: a
 * log that streams would talk over everything else on the page.
 */
export const LogViewer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the scrolling region for a screen reader, such as "Deploy log". Not shown. */
    readonly label: string
    /** The lines, oldest first. */
    readonly lines: ReadonlyArray<LogLine>
    /** The levels to show. Every level by default. */
    readonly levels?: ReadonlyArray<LogLevel> | undefined
    /** `false` keeps each message on one line and scrolls sideways. On by default. */
    readonly wrap?: boolean | undefined
    /** Shown when no line is left to show. "Nothing to show" by default. `labels.empty` does the same. */
    readonly emptyLabel?: string | undefined
    /** Replaces the viewer's own words, such as for another language. English by default. */
    readonly labels?: Partial<LogViewerLabels> | undefined
    /** The language a `Date` time is written in, as a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...logViewerLabels, ...options.labels }
  const times = new Intl.DateTimeFormat(options.locale, { timeStyle: "medium" })
  const shown = options.levels === undefined ? options.lines : options.lines.filter((line) => options.levels!.includes(line.level))
  return h.div
    .class(cn("max-h-72 w-full overflow-auto rounded-lg border bg-card font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-ring", options.class))
    .attrs({ role: "region", "aria-label": options.label, tabindex: "0" })
    .children(
      shown.length === 0
        ? h.p.class("m-0 p-3 text-muted-foreground").children(options.emptyLabel ?? labels.empty)
        // Unwrapped, the list is as wide as its longest line, so every row's tint and hover reach the end of it.
        : h.ol.attr("role", "list").class(cn("m-0 list-none py-2 ps-0", options.wrap === false && "w-max min-w-full")).children(
          ...shown.map((line, index) =>
            h.li.key(String(index)).class(cn(
              "grid grid-cols-[auto_3.5rem_1fr] gap-3 px-3 hover:bg-accent",
              line.level === "error" ? "bg-destructive/5" : ""
            )).attr("data-level", line.level).children(
              h.span.class("text-muted-foreground tabular-nums").children(typeof line.time === "string" ? line.time : Number.isNaN(line.time.getTime()) ? "" : times.format(line.time)),
              h.span.class(cn("font-semibold uppercase", levelClass[line.level])).children(labels.levels[line.level]),
              h.span.class(options.wrap === false ? "whitespace-pre" : "break-words whitespace-pre-wrap").children(line.message)
            )
          )
        )
    )
}
