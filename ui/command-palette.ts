import type { Html } from "effect/ui/html"
import { Autocomplete, Dialog } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { DialogBackdrop } from "#ui/dialog"
import { KbdGroup } from "#ui/kbd"

/** One command. `label` must be unique: picking reports it. */
export type Command = {
  readonly value: string
  readonly label: string
  readonly group?: string | undefined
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
    readonly key: string
    readonly open: boolean
    readonly query: string
    readonly commands: ReadonlyArray<Command>
    readonly onOpenChange: (open: boolean) => Msg
    readonly onQuery: (query: string) => Msg
    readonly onRun: (value: string) => Msg
    readonly title?: string | undefined
    readonly placeholder?: string | undefined
    readonly emptyLabel?: string | undefined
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
            "transition-[opacity,scale] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            options.class
          )).children(
            dialog.title(h.h2.class("sr-only")).children(title),
            Autocomplete(h, {
              key: `${options.key}-search`,
              props: { open: false, inline: true, value: options.query, items, mode: "list", autoHighlight: "always" },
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
                  const keys = options.commands.find((command) => command.value === item.value)?.keys
                  return search.item({
                    element: h.div.class(
                      "flex min-h-8 cursor-default items-center justify-between gap-3 rounded-md px-2 py-1.5 select-none " +
                        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:opacity-50"
                    ),
                    value: item.value
                  }).children(
                    h.span.children(item.label),
                    keys === undefined ? "" : KbdGroup(h, keys, { size: "sm" }).attr("aria-hidden", "true")
                  )
                }
                return h.div.class("flex min-h-0 flex-col").children(
                  search.inputGroup(h.div.class("flex items-center gap-2 border-b px-3")).children(
                    h.svg.class("size-4 shrink-0 text-muted-foreground").attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
                      h.path.attrs({ d: "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                    ),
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
                  search.empty(h.div.class("px-3 py-6 text-center text-muted-foreground")).children(options.emptyLabel ?? "No commands found."),
                  search.status(h.div.class("sr-only"))
                )
              }
            })
          )
        )
      ))
  })
}
