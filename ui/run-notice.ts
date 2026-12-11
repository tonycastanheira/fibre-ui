import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"

export type NoticeKind = "error" | "stopped" | "info"

export type Notice = { readonly kind: NoticeKind; readonly title: string; readonly description?: string | undefined }

/**
 * The notice a run ends with, if any: an error with its message when it
 * failed, "Stopped" when it was cancelled, and `undefined` otherwise.
 */
export const noticeOf = (
  run: Run.Run,
  labels: { readonly failed?: string; readonly stopped?: string } = {}
): Notice | undefined =>
  run.status === "failed"
    ? { kind: "error", title: labels.failed ?? "Something went wrong", description: run.error?.message }
    : run.status === "cancelled"
    ? { kind: "stopped", title: labels.stopped ?? "Stopped" }
    : undefined

const icons: Record<NoticeKind, string> = {
  error: "M8 2.5l6 10.5H2zM8 6.5v3M8 11.5v.01",
  stopped: "M5 5h6v6H5z",
  info: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 7.5v4M8 5v.01"
}

/**
 * A row in the conversation that isn't a message: the run failed, was
 * stopped, or the app has something to say. An error can offer `onRetry`.
 *
 * It isn't a live region: `ChatAnnouncer` already says when a run fails or
 * stops, and saying it twice would be noise.
 */
export const RunNotice = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What to say: its `kind`, a `title` and an optional `description`. `noticeOf(run)` makes one from a finished run. */
    readonly notice: Notice
    /** The message to send when "Try again" is pressed. Only shown for an `error`. */
    readonly onRetry?: Msg | undefined
    /** The retry button's text. "Try again" by default. */
    readonly retryLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const { kind } = options.notice
  return h.div
    .class(cn(
      "flex items-start gap-3 rounded-lg border px-3 py-2.5 text-[13px]",
      kind === "error" ? "border-agent-failed/40 bg-agent-failed-wash" : "bg-muted/60",
      options.class
    ))
    .attr("data-notice", kind)
    .children(
      h.svg
        .class(cn("mt-0.5 size-4 shrink-0", kind === "error" ? "text-agent-failed" : "text-muted-foreground"))
        .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
        .children(
          h.path.attrs({ d: icons[kind], fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
        ),
      h.div.class("grid min-w-0 flex-1 gap-0.5").children(
        h.span.class("font-medium").children(options.notice.title),
        options.notice.description === undefined
          ? ""
          : h.span.class("text-foreground/80").children(options.notice.description)
      ),
      kind === "error" && options.onRetry !== undefined
        ? h.button
          .class(buttonVariants({ variant: "outline", size: "sm" }))
          .attrs({ type: "button", "data-retry": "" })
          .on("click", options.onRetry)
          .children(options.retryLabel ?? "Try again")
        : ""
    )
}
