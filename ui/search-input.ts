import { Html } from "effect/ui/html"
import { Input, InputAction, InputGroup, InputIcon } from "#ui/input"
import { KbdGroup } from "#ui/kbd"
import { cn } from "#lib/cn"

const Field = Html.ref("SearchInputField", "input")

/**
 * The field's ref, for the app to give it focus. The clear button goes away
 * once the query is empty, so on `onClear` focus the field again:
 * `.run(HtmlCommand.Focus.make({ ref: searchInputRef("search") }).pipe(Command.asNoop))`.
 */
export const searchInputRef = (key: string) => Field.at(key)

/**
 * A search field: a magnifier, the query, a button that clears it once there
 * is one, and an optional shortcut hint such as `["⌘", "K"]` while it's
 * empty. It is `type="search"` with a label, so Escape clears it in most
 * browsers too. The app keeps the query, and gives the field focus back on
 * `onClear` with `searchInputRef(key)`.
 */
export const SearchInput = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly label: string
    readonly value: string
    readonly onUpdate: (value: string) => Msg
    readonly onClear: () => Msg
    readonly placeholder?: string | undefined
    readonly shortcut?: ReadonlyArray<string> | undefined
    readonly id?: string | undefined
    readonly name?: string | undefined
    readonly clearLabel?: string | undefined
    readonly class?: string | undefined
  }
) =>
  InputGroup(h, { class: cn("pr-1", options.class) }).attr("role", "search").children(
    InputIcon(h).children(
      h.svg.attrs({ viewBox: "0 0 16 16" }).children(
        h.path.attrs({ d: "M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM14.5 14.5l-3.6-3.6", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
      )
    ),
    Input(h, { props: { value: options.value }, onUpdate: ({ value }) => options.onUpdate(value) }).ref(searchInputRef(options.key)).attrs({
      type: "search",
      "aria-label": options.label,
      autocomplete: "off",
      ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder }),
      ...(options.id === undefined ? {} : { id: options.id }),
      ...(options.name === undefined ? {} : { name: options.name })
    }).class("[&::-webkit-search-cancel-button]:appearance-none"),
    options.value === ""
      ? options.shortcut === undefined ? "" : KbdGroup(h, options.shortcut, { class: "mr-1.5 shrink-0" })
      : InputAction(h).attrs({ "aria-label": options.clearLabel ?? "Clear the search" }).on("click", options.onClear).children(
        h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
          h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
        )
      )
  )
