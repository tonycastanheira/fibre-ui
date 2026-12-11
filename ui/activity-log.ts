import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { type AgentState, agentStateLabels, AgentStateIcon } from "#ui/agent-status"
import { toolCallLabels } from "#ui/tool-call"
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineSeparator,
  type TimelineTone
} from "#ui/timeline"

/** One line of the log. */
export type Activity = {
  readonly id: string
  readonly title: string
  readonly state: AgentState
  readonly detail?: string | undefined
}

const toolStates: Record<Run.ToolCallState, AgentState> = {
  calling: "working",
  running: "working",
  waiting: "waiting",
  done: "done",
  failed: "failed",
  denied: "failed"
}

/**
 * What a run has done, for the log: each tool call in order, then each step
 * still under way. Map the result to rename tools for people.
 */
export const activityOf = (
  run: Run.Run,
  options: {
    /** Words for a tool call's state, shown as its `detail`, in place of `tool-call`'s own. */
    readonly labels?: Partial<Record<Run.ToolCallState, string>> | undefined
  } = {}
): ReadonlyArray<Activity> => {
  const labels = { ...toolCallLabels, ...options.labels }
  return [
    ...run.items.flatMap((item): ReadonlyArray<Activity> =>
      item._tag === "ToolCall"
        ? [{ id: item.id, title: item.name, state: toolStates[item.state], detail: labels[item.state] }]
        : []
    ),
    ...run.steps.map((step): Activity => ({ id: `step:${step}`, title: step, state: "working" }))
  ]
}

const tones: Record<AgentState, TimelineTone> = {
  working: "brand",
  waiting: "warning",
  done: "success",
  failed: "destructive"
}

/**
 * The run's activity as a timeline: what the agent did, with an icon for each
 * state, so it never rests on colour alone, and the state in words for a
 * screen reader. A list with a name, quiet to
 * screen readers until someone reads it; `chat-announcer` says what matters.
 */
export const ActivityLog = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "What the agent did". Not shown. */
    readonly label: string
    /** The lines, in order, oldest first. `activityOf(run)` builds them from a run. */
    readonly activities: ReadonlyArray<Activity>
    /** Shown in place of the list when there are no activities. "Nothing yet." by default. */
    readonly emptyLabel?: string | undefined
    /** The word for each state a screen reader hears before a line's title, replacing `agentStateLabels`, such as for another language. Not shown. */
    readonly stateLabels?: Partial<Record<AgentState, string>> | undefined
    readonly class?: string | undefined
  }
) => {
  const stateLabels = { ...agentStateLabels, ...options.stateLabels }
  return options.activities.length === 0
    ? h.p.class(cn("m-0 text-xs text-muted-foreground", options.class)).children(options.emptyLabel ?? "Nothing yet.")
    : Timeline(h, { class: options.class }).attrs({ role: "list", "aria-label": options.label }).children(
      ...options.activities.map((activity) =>
        TimelineItem(h).attr("data-activity", activity.id).attr("data-state", activity.state).children(
          TimelineSeparator(h).children(
            TimelineDot(h, { variant: "icon", tone: tones[activity.state] }).children(
              AgentStateIcon(h, { state: activity.state })
            ),
            TimelineConnector(h)
          ),
          TimelineContent(h).children(
            // The icon is hidden from screen readers, so the state is said in words.
            h.span.class("sr-only").children(`${stateLabels[activity.state]}: `),
            h.span.class("font-mono text-xs font-medium").children(activity.title),
            activity.detail === undefined ? "" : h.span.class("text-xs text-muted-foreground").children(activity.detail)
          )
        )
      )
    )
}
