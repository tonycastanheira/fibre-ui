import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { AgentStateIcon } from "#ui/agent-status"

export const TaskState = Schema.Literals(["pending", "working", "done", "failed", "skipped"])
export type TaskState = typeof TaskState.Type

/** One task of an agent's plan. */
export const Task = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  state: TaskState,
  /** A line under it, such as what it found or why it failed. */
  detail: Schema.optionalKey(Schema.String)
})

export type Task = typeof Task.Type

export type TaskLabels = Record<TaskState, string>

export const taskLabels: TaskLabels = {
  pending: "To do",
  working: "In progress",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped"
}

const colour: Record<TaskState, string> = {
  pending: "text-muted-foreground",
  working: "text-agent-working",
  done: "text-agent-done",
  failed: "text-agent-failed",
  skipped: "text-muted-foreground"
}

/**
 * An agent's plan as a checklist that fills in as it works: each task with
 * an icon for its state (never colour alone) and, for screen readers, the
 * state in words. The summary counts what's done, such as "Plan · 2 of 5
 * done", and folds the list away.
 *
 * The tasks come from the app: an agent's plan usually arrives in its
 * state (AG-UI `STATE_SNAPSHOT` and `STATE_DELTA`), and `Run.steps` names the
 * steps running now.
 */
export const Plan = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The summary's heading, such as "Plan". */
    readonly title: string
    /** The tasks, in order. */
    readonly tasks: ReadonlyArray<Task>
    /** Whether it starts open; true by default. Pass `false` to start folded. */
    readonly open?: boolean | undefined
    /** Replaces some of the words a screen reader hears for each state, to translate them. */
    readonly labels?: Partial<TaskLabels> | undefined
    /** Writes the count in the summary; "2 of 5 done" by default. */
    readonly progress?: ((done: number, total: number) => string) | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...taskLabels, ...options.labels }
  const total = options.tasks.length
  const done = options.tasks.filter((task) => task.state === "done").length
  const progress = options.progress ?? ((d: number, t: number) => `${d} of ${t} done`)
  return h.details
    .class(cn("group/plan rounded-lg border bg-card text-[13px]", options.class))
    .attrs({ "data-plan": "", ...(options.open === false ? {} : { open: "" }) })
    .children(
      h.summary
        .class("flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 [&::-webkit-details-marker]:hidden")
        .children(
          h.svg.class("size-3.5 text-muted-foreground transition-transform motion-reduce:transition-none rtl:-scale-x-100 group-open/plan:rotate-90 rtl:group-open/plan:-rotate-90").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
            h.path.attrs({ d: "M6 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
          ),
          h.span.class("font-medium").children(options.title),
          h.span.class("ms-auto text-muted-foreground tabular-nums").children(progress(done, total))
        ),
      h.ol.attr("role", "list").class("m-0 grid list-none gap-0.5 border-t p-0 px-3 py-2").children(
        ...options.tasks.map((task) =>
          h.li.class("flex items-start gap-2 py-1").attrs({ "data-task": task.id, "data-state": task.state }).children(
            h.span.class(cn("mt-0.5 grid size-4 shrink-0 place-items-center", colour[task.state])).children(
              task.state === "pending" || task.state === "skipped"
                ? h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                  h.circle.attrs({ cx: "8", cy: "8", r: "5.5", fill: "none", stroke: "currentColor", "stroke-width": "1.5", ...(task.state === "skipped" ? { "stroke-dasharray": "2 2" } : {}) })
                )
                : AgentStateIcon(h, { state: task.state })
            ),
            h.div.class("grid min-w-0 gap-0.5").children(
              h.span
                .class(cn(
                  task.state === "done" && "text-muted-foreground",
                  task.state === "skipped" && "text-muted-foreground line-through",
                  task.state === "working" && "font-medium"
                ))
                .children(task.label, h.span.class("sr-only").children(`, ${labels[task.state]}`)),
              task.detail === undefined ? "" : h.span.class("text-muted-foreground").children(task.detail)
            )
          )
        )
      )
    )
}
