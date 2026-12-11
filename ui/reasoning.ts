import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ChevronDown } from "lucide"
import { cn } from "#lib/cn"
import { AgentStateIcon } from "#ui/agent-status"
import { Icon } from "#ui/icon"

/**
 * The agent's reasoning, folded away: a line that says it is thinking, or has
 * thought, which opens to the text. A native `<details>`, so it opens with the
 * keyboard and never moves focus or the scroll position by itself.
 *
 * Providers often send only a summary of the reasoning, or nothing but the
 * fact that it happened; an empty `text` shows the line alone.
 */
export const Reasoning = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The run's reasoning item: its `id`, its `text` so far, and whether it is still `streaming`. */
    readonly reasoning: Run.Reasoning
    /** The line while it streams; "Thinking" by default. */
    readonly thinkingLabel?: string | undefined
    /** The line once it's done; "Thought" by default. */
    readonly thoughtLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const { reasoning } = options
  const label = reasoning.streaming ? options.thinkingLabel ?? "Thinking" : options.thoughtLabel ?? "Thought"
  const line = h.span.class("inline-flex items-center gap-1.5").children(
    reasoning.streaming ? AgentStateIcon(h, { state: "working", class: "size-3" }) : "",
    label
  )
  const base = "text-xs text-muted-foreground"
  return reasoning.text === ""
    ? h.p.class(cn("m-0", base, options.class)).attr("data-reasoning", reasoning.id).children(line)
    : h.details
      .class(cn("group/reasoning", base, options.class))
      .attrs({ "data-reasoning": reasoning.id, "data-streaming": String(reasoning.streaming) })
      .children(
        h.summary
          .class(
            "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm select-none hover:text-foreground " +
              "[&::-webkit-details-marker]:hidden"
          )
          .children(
            line,
            // Points to the end while folded, and down once open.
            Icon(h, { icon: ChevronDown, class: "size-3 -rotate-90 transition-transform motion-reduce:transition-none rtl:rotate-90 group-open/reasoning:rotate-0 rtl:group-open/reasoning:rotate-0" })
          ),
        h.div
          .class("mt-2 border-s-2 ps-3 leading-relaxed whitespace-pre-wrap italic")
          .children(reasoning.text)
      )
}
