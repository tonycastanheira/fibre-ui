import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** How serious a line is. */
export type LogLevel = "debug" | "info" | "warn" | "error"

/** One line of a log: when, how serious, and what it says. */
export interface LogLine {
  readonly time: string
  readonly level: LogLevel
  readonly message: string
}

const levelClass = {
  debug: "text-muted-foreground",
  info: "text-brand",
  warn: "text-warning",
  error: "text-destructive"
} as const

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
    /** Shown when no line is left to show. "Nothing to show" by default. */
    readonly emptyLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const shown = options.levels === undefined ? options.lines : options.lines.filter((line) => options.levels!.includes(line.level))
  return h.div
    .class(cn("max-h-72 w-full overflow-auto rounded-lg border bg-card font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-ring", options.class))
    .attrs({ role: "region", "aria-label": options.label, tabindex: "0" })
    .children(
      shown.length === 0
        ? h.p.class("m-0 p-3 text-muted-foreground").children(options.emptyLabel ?? "Nothing to show")
        // Unwrapped, the list is as wide as its longest line, so every row's tint and hover reach the end of it.
        : h.ol.attr("role", "list").class(cn("m-0 list-none py-2 ps-0", options.wrap === false && "w-max min-w-full")).children(
          ...shown.map((line, index) =>
            h.li.key(String(index)).class(cn(
              "grid grid-cols-[auto_3.5rem_1fr] gap-3 px-3 hover:bg-accent",
              line.level === "error" ? "bg-destructive/5" : ""
            )).attr("data-level", line.level).children(
              h.span.class("text-muted-foreground tabular-nums").children(line.time),
              h.span.class(cn("font-semibold uppercase", levelClass[line.level])).children(line.level),
              h.span.class(options.wrap === false ? "whitespace-pre" : "break-words whitespace-pre-wrap").children(line.message)
            )
          )
        )
    )
}
