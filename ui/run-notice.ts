import type { Html } from "effect/ui/html"
import { CircleStop, type IconNode, Info, TriangleAlert } from "lucide"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"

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

const icons: Record<NoticeKind, IconNode> = {
  error: TriangleAlert,
  stopped: CircleStop,
  info: Info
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
      Icon(h, {
        icon: icons[kind],
        class: cn("mt-0.5 size-4 shrink-0", kind === "error" ? "text-agent-failed" : "text-muted-foreground")
      }),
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
