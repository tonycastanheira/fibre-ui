import type { Html } from "effect/ui/html"
import { Autocomplete, Dialog } from "effect/ui/kit"
import { Search } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"
import { DialogBackdrop } from "#ui/dialog"
import { KbdGroup } from "#ui/kbd"

/** One command. `label` must be unique: picking reports it. */
export type Command = {
  readonly value: string
  readonly label: string
  readonly group?: string | undefined
  /** A second line under the label, such as where a search result is. Read out with the label. */
  readonly description?: string | undefined
  /** Its keys, shown at the end of the row, such as `["⌘", "N"]`. */
  readonly keys?: ReadonlyArray<string> | undefined
  readonly disabled?: boolean | undefined
}

/**
 * A searchable list of commands in a dialog, usually opened with ⌘K: type
 * to filter, move with the arrow keys, Enter to run. Built on the kit's
 * `Dialog` and an inline `Autocomplete`, so focus stays in the search field,
 * the highlighted command is named to a screen reader, Escape closes, and
 * focus goes back where it was.
 *
 * It holds no state: pass `open` and `query`, apply `onOpenChange` and
 * `onQuery`, and run the command `onRun` names. Open it from a shortcut with
 * the kit's `HtmlKeyboard` or a document `keydown` subscription.
 */
export const CommandPalette = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the dialog and its search are mounted with it. */
    readonly key: string
    /** Whether the palette shows. Keep it in the model and set it from `onOpenChange`. */
    readonly open: boolean
    /** The text in the search field, which filters the commands. Keep it in the model and set it from `onQuery`. */
    readonly query: string
    /** Every command, in order. Commands with the same `group` are shown together under its name. */
    readonly commands: ReadonlyArray<Command>
    /**
     * How the search text matches the labels: `"contains"` by default, or
     * `"startsWith"`, `"endsWith"`. `"none"` shows every command as given,
     * for results the app finds itself, such as from a search index.
     */
    readonly filter?: "contains" | "startsWith" | "endsWith" | "none" | undefined
    /** Sent when the palette asks to open or close, such as on Escape or a press outside. */
    readonly onOpenChange: (open: boolean) => Msg
    /** Sent as the search text changes, and with `""` once the palette has closed. */
    readonly onQuery: (query: string) => Msg
    /** Sent with the picked command's `value`. The palette stays open: close it here if it should. */
    readonly onRun: (value: string) => Msg
    /** Names the dialog and the search field for a screen reader. "Command palette" by default. Not shown. */
    readonly title?: string | undefined
    /** The search field's placeholder. "Type a command or search" by default. */
    readonly placeholder?: string | undefined
    /** Shown when no command matches. "No commands found." by default. */
    readonly emptyLabel?: string | undefined
    /**
     * What a screen reader hears as the list changes, given how many commands
     * match: "3 results" and "1 result" by default. With none, it hears
     * `emptyLabel` instead.
     */
    readonly resultsLabel?: ((count: number) => string) | undefined
    readonly class?: string | undefined
  }
) => {
  const items = options.commands.map(({ disabled, group, label, value }) => ({
    value,
    label,
    ...(group === undefined ? {} : { group }),
    ...(disabled === undefined ? {} : { disabled })
  }))
  const title = options.title ?? "Command palette"
  const resultsLabel = options.resultsLabel ?? ((count: number) => (count === 1 ? "1 result" : `${count} results`))
  return Dialog(h, {
    key: options.key,
    props: { open: options.open },
    onEmit: {
      RequestedOpen: () => options.onOpenChange(true),
      RequestedClose: () => options.onOpenChange(false),
      Settled: ({ open }) => open ? undefined : options.query === "" ? undefined : options.onQuery("")
    },
    view: (dialog) =>
      // The portal is undefined while closed; the wrapper keeps the view an element.
      h.div.attr("data-command-palette", options.key).children(dialog.portal(h.div)?.children(
        DialogBackdrop(h, dialog),
        dialog.viewport(h.div.class("pointer-events-none fixed inset-0 grid items-start justify-items-center p-4 pt-[12vh]")).children(
          dialog.popup(h.div).class(cn(
            "pointer-events-auto flex max-h-[min(28rem,80vh)] w-full max-w-xl flex-col overflow-hidden rounded-xl border",
            "bg-popover text-[13px] text-foreground shadow-float outline-none",
            "transition-[opacity,scale] duration-150 motion-reduce:transition-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            options.class
          )).children(
            dialog.title(h.h2.class("sr-only")).children(title),
            Autocomplete(h, {
              key: `${options.key}-search`,
              props: {
                open: false,
                inline: true,
                value: options.query,
                items,
                mode: "list",
                filter: options.filter ?? "contains",
                autoHighlight: "always"
              },
              onEmit: {
                RequestedOpen: () => undefined,
                RequestedClose: () => undefined,
                Highlighted: () => undefined,
                Settled: () => undefined,
                Updated: ({ reason, value }) => {
                  if (reason !== "item-press") return options.onQuery(value)
                  const picked = options.commands.find((command) => command.label === value)
                  return picked === undefined ? undefined : options.onRun(picked.value)
                }
              },
              view: (search) => {
                const row = (item: { readonly value: string; readonly label: string }) => {
                  const command = options.commands.find((candidate) => candidate.value === item.value)
                  const keys = command?.keys
                  const description = command?.description
                  return search.item({
                    element: h.div.class(
                      "flex min-h-8 cursor-default items-center justify-between gap-3 rounded-md px-2 py-1.5 select-none " +
                        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:opacity-50"
                    ),
                    value: item.value
                  }).children(
                    description === undefined
                      ? h.span.children(item.label)
                      : h.span.class("grid min-w-0 gap-0.5").children(
                        h.span.class("truncate").children(item.label),
                        h.span.class("line-clamp-2 text-xs text-muted-foreground").children(description)
                      ),
                    keys === undefined ? "" : KbdGroup(h, { keys, size: "sm" }).attr("aria-hidden", "true")
                  )
                }
                return h.div.class("flex min-h-0 flex-col").children(
                  search.inputGroup(h.div.class("flex items-center gap-2 border-b px-3")).children(
                    Icon(h, { icon: Search, class: "size-4 shrink-0 text-muted-foreground" }),
                    search.input(h.input)
                      .class("h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground")
                      .attrs({ "aria-label": title, placeholder: options.placeholder ?? "Type a command or search" })
                  ),
                  search.list(h.div.class("min-h-0 flex-1 scroll-py-1 overflow-y-auto p-1.5 data-[empty]:p-0")).children(
                    ...search.groups.map((group) =>
                      group.key === undefined
                        ? h.div.children(...group.items.map((item) => row(item)))
                        : search.group({ element: h.div.class("pb-1"), group: group.key }).children(
                          search.groupLabel({ element: h.div.class("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground"), group: group.key })
                            .children(group.key),
                          ...group.items.map((item) => row(item))
                        )
                    )
                  ),
                  // The kit keeps `empty` in the page while commands match, with no children:
                  // `empty:p-0` stops its padding leaving a gap under the list then.
                  search.empty(h.div.class("px-3 py-6 text-center text-muted-foreground empty:p-0")).children(options.emptyLabel ?? "No commands found."),
                  // A polite live region. Empty with no matches, as `empty` is a live region too and says so.
                  search.status(h.div.class("sr-only")).children(search.items.length === 0 ? "" : resultsLabel(search.items.length))
                )
              }
            })
          )
        )
      ))
  })
}
