import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"
import { cn } from "#lib/cn"

/**
 * A block of code with a header and a copy button:
 * `CodeBlock(h, { key: "install", code: "bun add fibre-ui", title: "Terminal" })`.
 *
 * - `title` names the block, such as a file name; without it, `language`
 *   is shown, if given
 * - `copyLabel` names the copy button for a screen reader
 * - `wrap: true` wraps long lines; by default they scroll sideways, and the
 *   scrolling region can be reached with Tab
 *
 * It shows the code as text. For colours, pass already highlighted children
 * with `highlighted`, such as Shiki's output turned into elements.
 */
export const CodeBlock = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly code: string
    readonly title?: string | undefined
    readonly language?: string | undefined
    readonly copyLabel?: string | undefined
    readonly wrap?: boolean | undefined
    readonly highlighted?: View.Content<Msg> | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = options.title ?? options.language
  return h.figure
    .class(cn("overflow-hidden rounded-lg border bg-muted text-foreground", options.class))
    .children(
      h.div
        .class("flex h-9 items-center justify-between gap-2 border-b bg-card pl-3 pr-1")
        .children(
          heading === undefined
            ? h.span
            : h.figcaption.class("truncate font-mono text-xs text-muted-foreground").children(heading),
          CopyButton(h, {
            key: `${options.key}-copy`,
            props: { text: options.code, label: options.copyLabel ?? (heading === undefined ? "Copy code" : `Copy ${heading}`) }
          })
        ),
      h.pre
        .class(cn(
          "overflow-x-auto p-3 font-mono text-[13px] leading-relaxed outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset",
          options.wrap === true && "whitespace-pre-wrap break-words"
        ))
        .attrs({
          tabindex: "0",
          ...(heading === undefined ? { "aria-label": "Code" } : { "aria-label": heading }),
          ...(options.language === undefined ? {} : { "data-language": options.language })
        })
        .children(h.code.children(options.highlighted ?? options.code))
    )
}
