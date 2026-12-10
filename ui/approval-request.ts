import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { AgentStateIcon } from "#ui/agent-status"
import { buttonVariants } from "#ui/button"
import { formatJson } from "#ui/tool-call"

/**
 * A run paused for the person: the agent's question, what the tool would do,
 * and buttons to approve or deny it. Answer with `Run.answer`, which gives the
 * `resume` entry for the next run.
 *
 * It is a labelled region, so a screen reader can find it in the landmarks,
 * and `chat-announcer` already says the question when the run pauses. With
 * `onReason`, a field lets the person say why they deny it.
 *
 * Once answered it goes away, and focus with it: move focus on, such as to
 * `chatComposerRef()`, when the answer arrives.
 */
export const ApprovalRequest = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly interrupt: Run.Interrupt
    /** The call it asks about, to show its arguments. */
    readonly call?: Run.ToolCall | undefined
    readonly title?: string | undefined
    readonly onApprove: Msg
    readonly onDeny: Msg
    readonly reason?: string | undefined
    readonly onReason?: ((reason: string) => Msg) | undefined
    readonly approveLabel?: string | undefined
    readonly denyLabel?: string | undefined
    readonly reasonLabel?: string | undefined
    /** True while the answer is being sent: the buttons stop taking presses. */
    readonly busy?: boolean | undefined
    readonly class?: string | undefined
  }
) => {
  const { call, interrupt } = options
  const titleId = `approval-${interrupt.id}`
  const title = options.title ?? (call === undefined ? "Approval needed" : `Allow ${call.name}?`)
  const busy = options.busy === true
  return h.section
    .class(cn("grid gap-3 rounded-lg border border-agent-waiting/40 bg-agent-waiting-wash p-4 text-[13px]", options.class))
    .attrs({ "aria-labelledby": titleId, "data-interrupt": interrupt.id, ...(busy ? { "aria-busy": "true" } : {}) })
    .children(
      h.div.class("flex items-start gap-2").children(
        h.span.class("mt-0.5 text-agent-waiting").children(AgentStateIcon(h, { state: "waiting" })),
        h.div.class("grid gap-1").children(
          h.h3.class("m-0 text-sm font-semibold").attr("id", titleId).children(title),
          interrupt.message === undefined ? "" : h.p.class("m-0 text-foreground").children(interrupt.message)
        )
      ),
      call === undefined || call.args === ""
        ? ""
        : h.pre
          .class("m-0 max-h-48 overflow-auto rounded-md border bg-background px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap break-words")
          .attrs({ tabindex: "0", "aria-label": `${call.name} arguments` })
          .children(formatJson(call.args)),
      options.onReason === undefined ? "" : (() => {
        const onReason = options.onReason
        return h.label.class("grid gap-1.5").children(
          h.span.class("text-xs font-medium text-muted-foreground").children(options.reasonLabel ?? "Reason (optional)"),
          h.input
            .class("h-8 rounded-md border border-input bg-background px-2.5 text-[13px]")
            .value(options.reason ?? "")
            .on("input", ({ value }) => onReason(value))
        )
      })(),
      h.div.class("flex flex-wrap gap-2").children(
        h.button
          .class(buttonVariants({ size: "sm" }))
          .attrs({ type: "button", "data-answer": "approve", ...(busy ? { "aria-disabled": "true" } : {}) })
          .on("click", () => busy ? undefined : options.onApprove)
          .children(options.approveLabel ?? "Approve"),
        h.button
          .class(buttonVariants({ size: "sm", variant: "outline" }))
          .attrs({ type: "button", "data-answer": "deny", ...(busy ? { "aria-disabled": "true" } : {}) })
          .on("click", () => busy ? undefined : options.onDeny)
          .children(options.denyLabel ?? "Deny")
      )
    )
}
