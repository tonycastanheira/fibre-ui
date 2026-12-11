import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { AgentStateIcon } from "#ui/agent-status"
import { buttonVariants } from "#ui/button"
import { inputVariants } from "#ui/input"
import { formatJson } from "#ui/tool-call"

/** Every piece of text the approval request shows or says to a screen reader. Pass your own to translate it. */
export type ApprovalRequestLabels = {
  /** The heading when there is no `call`. */
  readonly approvalNeeded: string
  /** The heading when there is a `call`, naming its tool. */
  readonly allow: (options: { readonly tool: string }) => string
  /** The name of the box that shows the call's arguments. */
  readonly arguments: (options: { readonly tool: string }) => string
  /** The label of the reason field. */
  readonly reason: string
  /** The approve button's text. */
  readonly approve: string
  /** The deny button's text. */
  readonly deny: string
}

/** The English defaults. */
export const approvalRequestLabels: ApprovalRequestLabels = {
  approvalNeeded: "Approval needed",
  allow: ({ tool }) => `Allow ${tool}?`,
  arguments: ({ tool }) => `${tool} arguments`,
  reason: "Reason (optional)",
  approve: "Approve",
  deny: "Deny"
}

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
    /** The interrupt the run paused on. Its `message` is shown as the question, and its `id` makes the heading's id. */
    readonly interrupt: Run.Interrupt
    /** The call it asks about, to show its arguments. */
    readonly call?: Run.ToolCall | undefined
    /** The heading, which also names the region. "Allow <tool>?" with a `call`, else "Approval needed". */
    readonly title?: string | undefined
    /** The message to send when Approve is pressed. */
    readonly onApprove: Msg
    /** The message to send when Deny is pressed. */
    readonly onDeny: Msg
    /** The reason typed so far, kept in your model. Only used with `onReason`. */
    readonly reason?: string | undefined
    /** Shows a field for a reason, and sends what is typed in it. Leave it out to show no field. */
    readonly onReason?: ((reason: string) => Msg) | undefined
    /** The approve button's text. "Approve" by default. */
    readonly approveLabel?: string | undefined
    /** The deny button's text. "Deny" by default. */
    readonly denyLabel?: string | undefined
    /** The reason field's label. "Reason (optional)" by default. */
    readonly reasonLabel?: string | undefined
    /** Your own wording for every piece of text, such as a translation. `title`, `approveLabel`, `denyLabel` and `reasonLabel` still win where given. */
    readonly labels?: Partial<ApprovalRequestLabels> | undefined
    /** True while the answer is being sent: the buttons stop taking presses. */
    readonly busy?: boolean | undefined
    /** The level of the title's heading, to fit the page's outline. 3 when left out. */
    readonly headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...approvalRequestLabels, ...options.labels }
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4, 5: h.h5, 6: h.h6 }[options.headingLevel ?? 3]
  const { call, interrupt } = options
  const titleId = `approval-${interrupt.id}`
  const title = options.title ?? (call === undefined ? labels.approvalNeeded : labels.allow({ tool: call.name }))
  const busy = options.busy === true
  return h.section
    .class(cn("grid gap-3 rounded-lg border border-agent-waiting/40 bg-agent-waiting-wash p-4 text-[13px]", options.class))
    .attrs({ "aria-labelledby": titleId, "data-interrupt": interrupt.id, ...(busy ? { "aria-busy": "true" } : {}) })
    .children(
      h.div.class("flex items-start gap-2").children(
        h.span.class("mt-0.5 text-agent-waiting").children(AgentStateIcon(h, { state: "waiting" })),
        h.div.class("grid gap-1").children(
          heading.class("m-0 text-sm font-semibold").attr("id", titleId).children(title),
          interrupt.message === undefined ? "" : h.p.class("m-0 text-foreground").children(interrupt.message)
        )
      ),
      call === undefined || call.args === ""
        ? ""
        // A named group scrolls, so Tab reaches it and a screen reader says
        // what it holds; a `pre` can't take a name.
        : h.div
          .class("max-h-48 overflow-auto rounded-md border bg-background")
          .attrs({ role: "group", tabindex: "0", "aria-label": labels.arguments({ tool: call.name }) })
          .children(
            h.pre.class("m-0 px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap break-words").attr("dir", "ltr").children(formatJson(call.args))
          ),
      options.onReason === undefined ? "" : (() => {
        const onReason = options.onReason
        return h.label.class("grid gap-1.5").children(
          h.span.class("text-xs font-medium text-muted-foreground").children(options.reasonLabel ?? labels.reason),
          h.input
            .class(inputVariants())
            .value(options.reason ?? "")
            .on("input", ({ value }) => onReason(value))
        )
      })(),
      h.div.class("flex flex-wrap gap-2").children(
        h.button
          .class(buttonVariants({ size: "sm" }))
          .attrs({ type: "button", "data-answer": "approve", ...(busy ? { "aria-disabled": "true" } : {}) })
          .on("click", () => busy ? undefined : options.onApprove)
          .children(options.approveLabel ?? labels.approve),
        h.button
          .class(buttonVariants({ size: "sm", variant: "outline" }))
          .attrs({ type: "button", "data-answer": "deny", ...(busy ? { "aria-disabled": "true" } : {}) })
          .on("click", () => busy ? undefined : options.onDeny)
          .children(options.denyLabel ?? labels.deny)
      )
    )
}
