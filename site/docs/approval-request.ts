import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An agent run has paused on an interrupt and needs a person to approve or deny a tool call before it goes on.",
    "Showing the arguments a tool would be called with, so the person can see what they are allowing.",
    "Letting the person say why they deny a call, so the agent can read the reason and try something else."
  ],
  whenNotToUse: [
    { text: "Confirming a destructive action that the person started themselves.", instead: "alert-dialog" },
    { text: "Showing a tool call that runs without asking.", instead: "tool-call" },
    { text: "Saying a run failed or was stopped.", instead: "run-notice" }
  ],
  usage: `
import { Run } from "fibre-ui"
import { ApprovalRequest } from "#ui/approval-request"

// In the model: \`run: Run.Run\`, \`reason: Schema.String\`, \`answering: Schema.Boolean\`.
// In the messages: \`Answered: { interruptId: Schema.String, approved: Schema.Boolean }\`,
// \`ReasonTyped: { value: Schema.String }\`.
// In update, \`Run.answer(model.run, { interruptId, approved, reason })\` gives the
// next run and the \`resume\` entry to send with the next request.
...model.run.interrupts.map((interrupt) =>
  ApprovalRequest(h, {
    interrupt,
    call: model.run.items.find((item): item is Run.ToolCall => item._tag === "ToolCall" && item.id === interrupt.toolCallId),
    reason: model.reason,
    onReason: (value) => Msg.ReasonTyped({ value }),
    busy: model.answering,
    onApprove: Msg.Answered({ interruptId: interrupt.id, approved: true }),
    onDeny: Msg.Answered({ interruptId: interrupt.id, approved: false })
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the arguments box, the reason field if there is one, Approve and Deny, in that order." },
    { keys: ["Enter"], action: "On Approve or Deny, presses it. `Space` does the same." }
  ],
  accessibility: [
    "It's a `section` named by its heading, so it appears in a screen reader's landmarks as \"Allow send_email?, region\". The heading is an `h3`.",
    "The interrupt's `message` is read as the question under the heading. `chat-announcer` already announces the question when the run pauses, so this region is not a live region.",
    "The arguments are in a scrolling box that is a Tab stop and is named \"<tool> arguments\", so keyboard users can scroll it and screen readers know what it holds.",
    "The reason field is wrapped in its label, \"Reason (optional)\" by default, so it is named without extra work.",
    "While `busy`, the region has `aria-busy=\"true\"` and both buttons have `aria-disabled=\"true\"` and ignore presses. They stay focusable, so focus isn't lost while the answer is sent.",
    "The waiting icon and tinted border are decoration; the heading and button text carry the meaning.",
    "Once the interrupt is answered the region goes away, and the focus in it goes too. Move focus yourself when the answer arrives, such as back to the composer with `chatComposerRef()`."
  ],
  motion: "Nothing moves in the region itself. The buttons change background colour over 150ms on hover, and the stylesheet's reduced-motion rule makes that instant with `prefers-reduced-motion: reduce`.",
  responsive: "It fills the width it's given. The arguments wrap and scroll after 192px of height. The buttons wrap onto a new line when they don't fit; they are 28px tall, so leave space round them on touch screens.",
  aiNotes: [
    "Pass `labels` to translate every piece of text, starting from `approvalRequestLabels`. `allow` and `arguments` are functions given `{ tool }`, so a translation can put the tool's name where its language needs it. `title`, `approveLabel`, `denyLabel` and `reasonLabel` still win where given.",
    "`interrupt`, `onApprove` and `onDeny` are required. Pass `call` to show the arguments, found by `interrupt.toolCallId` in `run.items`.",
    "Answer with `Run.answer(run, { interruptId, approved, reason })`. It removes the interrupt and gives the `resume` entry; don't edit `run.interrupts` yourself.",
    "Set `busy` while the answer is being sent, so a double press can't send it twice.",
    "Keep `reason` in the model and update it from `onReason`. Without `onReason` there is no field, and `reason` does nothing.",
    "Render one per interrupt in `run.interrupts`. The heading's id comes from the interrupt's `id`, so two with the same id clash.",
    "Don't put it in a dialog. It belongs in the conversation, where the person can read what led to it."
  ],
  related: ["tool-call", "agent-status", "chat-announcer", "run-notice", "chat-composer"]
} satisfies Doc
