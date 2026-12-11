import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * Where an agent's run, a tool call or a step stands. `waiting` is paused
 * for the person, such as for an approval.
 */
export type AgentState = "working" | "waiting" | "done" | "failed"

const tones = {
  working: "bg-agent-working-wash text-agent-working",
  waiting: "bg-agent-waiting-wash text-agent-waiting",
  done: "bg-agent-done-wash text-agent-done",
  failed: "bg-agent-failed-wash text-agent-failed"
} as const

const plain = {
  working: "text-agent-working",
  waiting: "text-agent-waiting",
  done: "text-agent-done",
  failed: "text-agent-failed"
} as const

/** The words each state shows. Pass your own to translate them. */
export const agentStateLabels: Record<AgentState, string> = {
  working: "Working",
  waiting: "Waiting for you",
  done: "Done",
  failed: "Failed"
}

/**
 * The state's icon, so it never rests on colour alone: a turning arc for
 * working, a pause for waiting, a tick for done and a cross for failed.
 * It is decorative; the label says the state.
 */
export const AgentStateIcon = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Which state's icon to draw. */
    readonly state: AgentState
    readonly class?: string | undefined
  }
) => {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2.5",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  } as const
  const shape = {
    working: [
      h.circle.attrs({ cx: "8", cy: "8", r: "5.5", ...stroke, opacity: "0.25" }),
      h.path.attrs({ d: "M8 2.5a5.5 5.5 0 0 1 5.5 5.5", ...stroke })
    ],
    waiting: [h.path.attrs({ d: "M6 5v6M10 5v6", ...stroke })],
    done: [h.path.attrs({ d: "M3.5 8.5l3 3 6-7", ...stroke })],
    failed: [h.path.attrs({ d: "M4.5 4.5l7 7M11.5 4.5l-7 7", ...stroke })]
  }[options.state]
  return h.svg
    .class(cn(
      "size-3.5 shrink-0",
      options.state === "working" && "motion-safe:animate-spin",
      options.class
    ))
    .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
    .children(...shape)
}

/**
 * Shows an agent's state as an icon and a word, in the theme's agent colours:
 * `AgentStatus(h, { state: "waiting" })`.
 *
 * - `variant: "pill"` (the default) puts it on the state's wash; `"plain"`
 *   draws only the icon and the word, for a row or a heading
 * - `label` replaces the word, such as "Needs approval" or "3 of 5 done"
 * - `live: true` makes it a status region, so a screen reader says each new
 *   state. Use it on one status per page at most, such as the run's own,
 *   not on every row
 */
export const AgentStatus = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Where the run, tool call or step stands. Picks the colour, the icon and the default word. */
    readonly state: AgentState
    /** Replaces the state's word, such as "Needs approval" or "3 of 5 done". Keep it true to `state`. */
    readonly label?: string | undefined
    /** `pill` (the default) sits on the state's wash; `plain` draws only the icon and the word, for a row or a heading. */
    readonly variant?: "pill" | "plain" | undefined
    /** Makes it a `status` region, so a screen reader says each new state. Use it on one status per page at most. */
    readonly live?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  h.span
    .class(cn(
      "inline-flex w-fit shrink-0 items-center gap-1.5 text-xs font-medium leading-none whitespace-nowrap",
      options.variant === "plain" ? plain[options.state] : cn("h-6 rounded-full px-2.5", tones[options.state]),
      options.class
    ))
    .attrs({ "data-state": options.state, ...(options.live === true ? { role: "status" } : {}) })
    .children(AgentStateIcon(h, { state: options.state }), options.label ?? agentStateLabels[options.state])
