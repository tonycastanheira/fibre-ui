import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"


const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * A JSON value as a tree that opens and closes, such as an API response or a
 * tool's result. Objects and arrays are native `<details>`, so they open with
 * Enter or Space and a screen reader says whether each is open; they say how
 * many entries they hold when closed. Levels deeper than `open` start
 * closed. Strings are quoted, so `"1"` and `1` look different.
 */
export const JsonViewer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The value to show, as `JSON.parse` returns it. */
    readonly value: unknown
    /** How many levels start open; 1 by default. */
    readonly open?: number | undefined
    /** Names the tree for a screen reader, such as "Response", and makes it a `group`. Not shown. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const openDepth = options.open ?? 1
  const scalar = (value: unknown) =>
    typeof value === "string"
      ? h.span.class("break-all text-foreground").children(JSON.stringify(value))
      : typeof value === "number"
      ? h.span.class("text-brand").children(String(value))
      : typeof value === "boolean"
      ? h.span.class("font-semibold text-brand").children(String(value))
      : h.span.class("text-muted-foreground").children(value === null ? "null" : String(value))
  const count = (value: ReadonlyArray<unknown> | object) =>
    Array.isArray(value) ? `[${value.length} ${value.length === 1 ? "item" : "items"}]` : `{${Object.keys(value).length} keys}`
  const node = (key: string | undefined, value: unknown, depth: number): View.Content<Msg> => {
    const name = key === undefined ? "" : h.span.class("text-foreground").children(`${key}: `)
    if (!Array.isArray(value) && !isObject(value)) return h.li.class("pl-4").children(name, scalar(value))
    const entries: ReadonlyArray<readonly [string, unknown]> = Array.isArray(value)
      ? value.map((item, index) => [String(index), item] as const)
      : Object.entries(value)
    return h.li.children(
      h.details.attrs(depth < openDepth ? { open: "" } : {}).children(
        h.summary.class("cursor-pointer list-none pl-4 marker:hidden hover:bg-accent [&::-webkit-details-marker]:hidden").children(
          h.span.class("-ml-4 inline-block w-4 text-muted-foreground transition-transform motion-reduce:transition-none [details[open]>summary>&]:rotate-90").attr("aria-hidden", "true").children("›"),
          name,
          h.span.class("text-muted-foreground").children(count(value))
        ),
        h.ul.attr("role", "list").class("m-0 ml-1.5 list-none border-l pl-2").children(...entries.map(([k, v]) => node(k, v, depth + 1)))
      )
    )
  }
  return h.div
    .class(cn("overflow-auto rounded-lg border bg-card p-3 font-mono text-xs leading-6", options.class))
    .attrs(options.label === undefined ? {} : { role: "group", "aria-label": options.label })
    .children(h.ul.attr("role", "list").class("m-0 list-none p-0").children(node(undefined, options.value, 0)))
}
