import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ChevronRight } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** Every piece of text the JSON viewer shows or says to a screen reader. */
export type JsonViewerLabels = {
  /** How many entries a closed array holds, shown inside `[ ]`: "2 items". */
  readonly arrayCount: (options: { readonly count: number }) => string
  /** How many keys a closed object holds, shown inside `{ }`: "4 keys". */
  readonly objectCount: (options: { readonly count: number }) => string
}

/** The English defaults. */
export const jsonViewerLabels: JsonViewerLabels = {
  arrayCount: ({ count }) => count === 1 ? "1 item" : `${count} items`,
  objectCount: ({ count }) => count === 1 ? "1 key" : `${count} keys`
}

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * A JSON value as a tree that opens and closes, such as an API response or a
 * tool's result. Objects and arrays are native `<details>`, so they open with
 * Enter or Space and a screen reader says whether each is open; they say how
 * many entries they hold when closed; an empty one is just `{}` or `[]`.
 * Levels deeper than `open` start closed. Strings are quoted, so `"1"` and
 * `1` look different.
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
    /** Replaces the viewer's own words, such as for another language. English by default. */
    readonly labels?: Partial<JsonViewerLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const openDepth = options.open ?? 1
  const labels = { ...jsonViewerLabels, ...options.labels }
  const scalar = (value: unknown) =>
    typeof value === "string"
      ? h.span.class("break-all text-foreground").children(JSON.stringify(value))
      : typeof value === "number"
      ? h.span.class("text-brand").children(String(value))
      : typeof value === "boolean"
      ? h.span.class("font-semibold text-brand").children(String(value))
      : h.span.class("text-muted-foreground").children(value === null ? "null" : String(value))
  const count = (value: ReadonlyArray<unknown> | object) => {
    const size = Array.isArray(value) ? value.length : Object.keys(value).length
    return Array.isArray(value) ? `[${labels.arrayCount({ count: size })}]` : `{${labels.objectCount({ count: size })}}`
  }
  const node = (key: string | undefined, value: unknown, depth: number): View.Content<Msg> => {
    const name = key === undefined ? "" : h.span.class("text-foreground").children(`${key}: `)
    if (!Array.isArray(value) && !isObject(value)) return h.li.class("ps-4").children(name, scalar(value))
    const entries: ReadonlyArray<readonly [string, unknown]> = Array.isArray(value)
      ? value.map((item, index) => [String(index), item] as const)
      : Object.entries(value)
    // An empty object or array has nothing to open: it's shown as `{}` or `[]`.
    if (entries.length === 0) return h.li.class("ps-4").children(name, h.span.class("text-muted-foreground").children(Array.isArray(value) ? "[]" : "{}"))
    return h.li.children(
      h.details.attrs(depth < openDepth ? { open: "" } : {}).children(
        h.summary.class("cursor-pointer list-none ps-4 marker:hidden hover:bg-accent [&::-webkit-details-marker]:hidden").children(
          h.span.class("-ms-4 inline-flex w-4 align-[-2px] text-muted-foreground transition-transform motion-reduce:transition-none [details[open]>summary>&]:rotate-90").children(Icon(h, { icon: ChevronRight, class: "size-3" })),
          name,
          h.span.class("text-muted-foreground").children(count(value))
        ),
        h.ul.attr("role", "list").class("m-0 ms-1.5 list-none border-s pl-2").children(...entries.map(([k, v]) => node(k, v, depth + 1)))
      )
    )
  }
  return h.div
    .class(cn("w-full overflow-auto rounded-lg border bg-card p-3 font-mono text-xs leading-6", options.class))
    // JSON reads left to right, like code, even on a right-to-left page.
    .attrs(options.label === undefined ? { dir: "ltr" } : { dir: "ltr", role: "group", "aria-label": options.label })
    .children(h.ul.attr("role", "list").class("m-0 list-none p-0").children(node(undefined, options.value, 0)))
}
