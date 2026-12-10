import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * Prompts to start from, or to follow a reply with, as a row of chips. Each
 * is a button: pressing it hands its `value` to `onPick`, to send it or to
 * put it in the composer. `label` names the group for screen readers, such
 * as "Suggested prompts".
 */
export const Suggestions = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly items: ReadonlyArray<{ readonly value: string; readonly label?: string | undefined }>
    readonly onPick: (value: string) => Msg
    readonly disabled?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  h.ul
    .class(cn("m-0 flex list-none flex-wrap gap-2 p-0", options.class))
    .attrs({ "aria-label": options.label, "data-suggestions": "" })
    .children(
      ...options.items.map((item) =>
        h.li.children(
          h.button
            .class(
              "rounded-full border bg-card px-3 py-1.5 text-left text-[13px] text-foreground transition-colors " +
                "hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none " +
                "aria-disabled:pointer-events-none aria-disabled:opacity-50"
            )
            .attrs({ type: "button", ...(options.disabled === true ? { "aria-disabled": "true" } : {}) })
            .on("click", () => (options.disabled === true ? undefined : options.onPick(item.value)))
            .children(item.label ?? item.value)
        )
      )
    )
