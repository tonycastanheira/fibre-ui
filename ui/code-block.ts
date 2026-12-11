import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"
import { cn } from "#lib/cn"

/** Every piece of text the block shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type CodeBlockLabels = {
  /** Names the copy button when the block has a title or language. */
  readonly copyNamed: (options: { readonly name: string }) => string
  /** Names the copy button when the block has neither. */
  readonly copy: string
  /** Names the code's scrolling region when there's no title or language. */
  readonly code: string
  /** Said once the code is copied. */
  readonly copied: string
  /** Said when the browser refuses to copy. */
  readonly copyFailed: string
}

/** The English defaults. */
export const codeBlockLabels: CodeBlockLabels = {
  copyNamed: ({ name }) => `Copy ${name}`,
  copy: "Copy code",
  code: "Code",
  copied: "Copied",
  copyFailed: "Couldn't copy"
}

/**
 * A block of code with a header and a copy button:
 * `CodeBlock(h, { key: "install", code: "bun add fibre-ui", title: "Terminal" })`.
 *
 * - `title` names the block, such as a file name; without it, `language`
 *   is shown, if given
 * - `copyLabel` names the copy button for a screen reader
 * - `wrap: true` wraps long lines; by default they scroll sideways, and the
 *   scrolling region can be reached with Tab. The region is named by the
 *   title, the language, or `label`
 * - with a title or language, the header is the `figure`'s `figcaption`,
 *   and the title alone names the figure
 *
 * It shows the code as text. For colours, pass already highlighted children
 * with `highlighted`, such as Shiki's output turned into elements.
 */
export const CodeBlock = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it mounts the copy button. */
    readonly key: string
    /** The code, shown when `highlighted` isn't given, and always what the button copies. */
    readonly code: string
    /** Shown in the header, such as a file name, and names the code for a screen reader. */
    readonly title?: string | undefined
    /** The code's language, such as "ts". Set as `data-language`, and shown in the header when there's no `title`. */
    readonly language?: string | undefined
    /** Names the copy button. "Copy" and the title by default, or "Copy code" without one. Wins over `labels`. */
    readonly copyLabel?: string | undefined
    /** Names the code's scrolling region when there's no `title` or `language`. "Code" by default. Wins over `labels.code`. */
    readonly label?: string | undefined
    /** Your own wording for the block's text, such as a translation. See `CodeBlockLabels`. */
    readonly labels?: Partial<CodeBlockLabels> | undefined
    /** Wraps long lines instead of scrolling them sideways. */
    readonly wrap?: boolean | undefined
    /** The code already coloured, as elements, shown in place of `code`. */
    readonly highlighted?: View.Content<Msg> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...codeBlockLabels, ...options.labels }
  const heading = options.title ?? options.language
  const caption = `${options.key}-caption`
  // The header is the figure's `figcaption` when there's a heading. It also
  // holds the copy button, so the figure is named by the heading alone.
  return h.figure
    .class(cn("w-full overflow-hidden rounded-lg border bg-muted text-foreground", options.class))
    .attrs(heading === undefined ? {} : { "aria-labelledby": caption })
    .children(
      (heading === undefined ? h.div : h.figcaption)
        .class("flex h-9 items-center justify-between gap-2 border-b bg-card ps-3 pe-1")
        .children(
          heading === undefined
            ? h.span
            : h.span.class("truncate font-mono text-xs text-muted-foreground").attr("id", caption).children(heading),
          CopyButton(h, {
            key: `${options.key}-copy`,
            props: {
              text: options.code,
              label: options.copyLabel ?? (heading === undefined ? labels.copy : labels.copyNamed({ name: heading })),
              copiedLabel: labels.copied,
              failedLabel: labels.copyFailed
            }
          })
        ),
      // A named region scrolls, so Tab reaches it and a screen reader says what
      // it is; a `pre` can't take a name. The outline sits inside, where the
      // figure's rounded clip can't cut it off.
      h.div
        .class("overflow-x-auto focus-visible:-outline-offset-2")
        .attrs({ role: "region", tabindex: "0", "aria-label": heading ?? options.label ?? labels.code, "data-code-region": "" })
        .children(
          h.pre
            .class(cn("p-3 font-mono text-[13px] leading-relaxed", options.wrap === true && "whitespace-pre-wrap break-words"))
            // Code reads left to right, even on a right-to-left page.
            .attrs(options.language === undefined ? { dir: "ltr" } : { dir: "ltr", "data-language": options.language })
            .children(h.code.children(options.highlighted ?? options.code))
        )
    )
}
