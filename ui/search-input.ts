import { Html } from "effect/ui/html"
import { Input, InputAction, InputGroup, InputIcon } from "#ui/input"
import { KbdGroup } from "#ui/kbd"
import { cn } from "#lib/cn"
import { Search, X } from "lucide"
import { Icon } from "#ui/icon"

const Field = Html.ref("SearchInputField", "input")

/** The words the search field says. English by default. */
export type SearchInputLabels = {
  /** Names the button that clears the query. */
  readonly clear: string
}

/** The English words of `SearchInput`. */
export const searchInputLabels: SearchInputLabels = { clear: "Clear the search" }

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
    /** Unique on the page: `searchInputRef(key)` finds the field with it. */
    readonly key: string
    /** Names the field for a screen reader, such as "Search the components". Not shown. */
    readonly label: string
    /** The query, kept in the model. */
    readonly value: string
    /** The message to send with the new query on each keystroke. */
    readonly onUpdate: (value: string) => Msg
    /** The message to send when the clear button is pressed. Empty `value` and focus the field again. */
    readonly onClear: () => Msg
    /** Shown in the empty field, such as "Search…". */
    readonly placeholder?: string | undefined
    /** Keys to show while the field is empty, such as `["⌘", "K"]`. Only a hint: the app binds the shortcut. */
    readonly shortcut?: ReadonlyArray<string> | undefined
    /** The field's id, for a `<label for>` elsewhere. */
    readonly id?: string | undefined
    /** A form field name: set it to submit the query with a form. */
    readonly name?: string | undefined
    /** Names the clear button; `labels.clear` by default. */
    readonly clearLabel?: string | undefined
    /** Its words, for another language. Any left out stay English; see `searchInputLabels`. */
    readonly labels?: Partial<SearchInputLabels> | undefined
    readonly class?: string | undefined
  }
) =>
  InputGroup(h, { class: cn("pe-1", options.class) }).attrs({ role: "search", "aria-label": options.label }).children(
    InputIcon(h).children(
      Icon(h, { icon: Search })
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
      ? options.shortcut === undefined ? "" : KbdGroup(h, { keys: options.shortcut, class: "me-1.5 shrink-0" })
      : InputAction(h).attrs({ "aria-label": options.clearLabel ?? { ...searchInputLabels, ...options.labels }.clear }).on("click", options.onClear).children(
        Icon(h, { icon: X })
      )
  )
