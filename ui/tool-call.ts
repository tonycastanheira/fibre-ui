import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ChevronDown } from "lucide"
import { cn } from "#lib/cn"
import { type AgentState, AgentStatus } from "#ui/agent-status"
import { Icon } from "#ui/icon"

/** The words each tool call state shows. Pass your own to translate them. */
export const toolCallLabels: Record<Run.ToolCallState, string> = {
  calling: "Preparing",
  running: "Running",
  waiting: "Needs your approval",
  done: "Done",
  failed: "Failed",
  denied: "Denied"
}

const states: Record<Run.ToolCallState, AgentState> = {
  calling: "working",
  running: "working",
  waiting: "waiting",
  done: "done",
  failed: "failed",
  denied: "failed"
}

/** Indents JSON for reading, and leaves anything else, such as half-streamed args, as it came. */
export const formatJson = (text: string): string => {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

const show = (value: unknown): string =>
  typeof value === "string" ? formatJson(value) : JSON.stringify(value, null, 2) ?? String(value)

/**
 * One tool call: its name and state, which open to show the arguments and the
 * result. A native `<details>`, so it opens with the keyboard and a screen
 * reader says whether it is open, with no state to keep.
 *
 * A run that ends without answering a tool the client runs leaves the call
 * `running`; pass `label` to say what it is waiting for.
 */
export const ToolCall = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The tool call from the run: its `name`, `state`, `args` and, once answered, `result`. */
    readonly call: Run.ToolCall
    /** The tool's name as people should read it. Defaults to the name the agent used. */
    readonly title?: string | undefined
    /** Replaces the state's words for this call only, such as "Waiting for the browser". */
    readonly label?: string | undefined
    /** Words for each state, replacing `toolCallLabels`, such as for another language. */
    readonly labels?: Partial<Record<Run.ToolCallState, string>> | undefined
    /** The heading over the arguments. "Arguments" by default. */
    readonly argumentsLabel?: string | undefined
    /** The heading over the result. "Result" by default. */
    readonly resultLabel?: string | undefined
    /** Starts open, showing the arguments and the result. */
    readonly open?: boolean | undefined
    readonly class?: string | undefined
  }
) => {
  const { call } = options
  const name = options.title ?? call.name
  const label = options.label ?? { ...toolCallLabels, ...options.labels }[call.state]
  const section = (heading: string, body: string) =>
    h.div.class("grid gap-1").children(
      h.div.class("text-xs font-medium text-muted-foreground").children(heading),
      // A named group scrolls, so Tab reaches it and a screen reader says what
      // it holds; a `pre` can't take a name. Not a region: a run can call the
      // same tool twice, and two landmarks with one name can't be told apart.
      h.div
        .class("max-h-60 overflow-auto rounded-md bg-muted")
        .attrs({ role: "group", tabindex: "0", "aria-label": `${heading}, ${name}` })
        .children(
          // JSON reads left to right in any language.
          h.pre.class("m-0 px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap break-words").attr("dir", "ltr").children(body)
        )
    )
  return h.details
    .class(cn("group/tool rounded-lg border bg-card text-[13px]", options.class))
    .attrs({ "data-tool-call": call.id, "data-state": call.state, ...(options.open === true ? { open: "" } : {}) })
    .children(
      h.summary
        .class(
          "flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 select-none hover:bg-accent " +
            "[&::-webkit-details-marker]:hidden"
        )
        .children(
          // The name and the state wrap as one, so on a narrow screen the
          // state goes under a long name rather than squeezing it.
          h.span.class("flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1").children(
            // A name for people reads as words; the agent's own name is code.
            options.title === undefined
              ? h.span.class("min-w-0 font-mono text-xs font-medium break-all").children(call.name)
              : h.span.class("min-w-0 font-medium").children(options.title),
            AgentStatus(h, { state: states[call.state], label, variant: "plain", class: "text-xs" })
          ),
          // Points to the end while folded, and down once open.
          Icon(h, { icon: ChevronDown, class: "size-3.5 text-muted-foreground -rotate-90 transition-transform motion-reduce:transition-none rtl:rotate-90 group-open/tool:rotate-0 rtl:group-open/tool:rotate-0" })
        ),
      h.div.class("grid gap-3 border-t px-3 py-3").children(
        section(options.argumentsLabel ?? "Arguments", call.args === "" ? "{}" : formatJson(call.args)),
        call.result === undefined ? "" : section(options.resultLabel ?? "Result", show(call.result))
      )
    )
}
