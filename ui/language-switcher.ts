import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Select } from "effect/ui/kit"
import { Languages } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"
import { MenuChevron, MenuPopup, MenuPositioner, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "#ui/menu"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"

/** Every piece of text the switcher shows or says to a screen reader. The languages' own names are not here: each names itself. */
export type LanguageSwitcherLabels = {
  /** Names the select and its list, or the menu's list of languages, such as "Language". */
  readonly label: string
  /** The menu's button, with the language in use, such as "Language: Português (Brasil)". It holds the name shown on the button. */
  readonly current: (options: { readonly language: string }) => string
  /** The hidden button that closes the open select for a screen reader. */
  readonly dismiss: string
}

/** The English defaults. */
export const languageSwitcherLabels: LanguageSwitcherLabels = {
  label: "Language",
  current: ({ language }) => `Language: ${language}`,
  dismiss: "Close the list"
}

/**
 * A language's name in that language, from `Intl.DisplayNames`, with its
 * first letter in capitals: `"pt-BR"` is "Português (Brasil)" and `"en"` is
 * "English". A tag the browser can't read is returned as it is.
 */
export const languageName = (tag: string): string => {
  try {
    const name = new Intl.DisplayNames([tag], { type: "language" }).of(tag) ?? tag
    const [first = "", ...rest] = [...name]
    return first.toLocaleUpperCase(tag) + rest.join("")
  } catch {
    return tag
  }
}

const Language = Schema.Struct({ tag: Schema.String, name: Schema.String })

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { tag: Schema.String }
})

const Events = UiSchema.TaggedEnum({ Changed: { tag: Schema.String } })

// Keeps only whether the list is open: the language in use is the app's.
const Switcher = Html.component({
  name: "LanguageSwitcher",
  props: Schema.Struct({
    variant: Schema.Literals(["select", "menu"]),
    value: Schema.String,
    languages: Schema.Array(Language),
    label: Schema.String,
    current: Schema.String,
    dismiss: Schema.String,
    hideLabel: Schema.Boolean,
    name: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message,
  events: Events
}).make({
  init: () => ({ open: false }),
  update: {
    Opened: (_, { open }) => ({ open }),
    // Picking the language already in use changes nothing, so it isn't reported.
    Picked: ($, { tag }) => tag === $.props.value ? { open: false } : $.set({ open: false }).emit(Events.Changed({ tag }))
  },
  view: (h, model) => {
    const { languages, value } = h.props
    const picked = languages.find((language) => language.tag === value)
    return h.props.variant === "menu"
      ? Menu(h, {
        key: "menu",
        props: {
          open: model.open,
          align: "end",
          sideOffset: 6,
          items: languages.map((language) => ({ value: language.tag, label: language.name, checked: language.tag === value }))
        },
        onEmit: {
          RequestedOpen: () => Message.Opened({ open: true }),
          RequestedClose: () => Message.Opened({ open: false }),
          Picked: ({ value: tag }) => Message.Picked({ tag }),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          h.div.class(cn("inline-flex", h.props.class)).children(
            MenuTrigger(h, menu, { variant: "ghost", size: "sm" })
              .attr("aria-label", h.props.current)
              .children(
                Icon(h, { icon: Languages }),
                h.span.class("truncate").attr("lang", picked?.tag).children(picked?.name ?? value),
                MenuChevron(h)
              ),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                MenuRadioGroup(h, menu, { label: h.props.label }).children(
                  ...languages.map((language) =>
                    MenuRadioItem(h, menu, { value: language.tag, closeOnClick: true }).attr("lang", language.tag).children(language.name)
                  )
                )
              )
            )
          )
      })
      : Select(h, {
        key: "select",
        props: {
          open: model.open,
          value: picked === undefined ? null : value,
          items: languages.map((language) => ({ value: language.tag, label: language.name })),
          dismissLabel: h.props.dismiss,
          ...(h.props.name === undefined ? {} : { name: h.props.name })
        },
        onEmit: {
          RequestedOpen: () => Message.Opened({ open: true }),
          RequestedClose: () => Message.Opened({ open: false }),
          Picked: ({ value: tag }) => typeof tag === "string" ? Message.Picked({ tag }) : undefined,
          Settled: () => undefined
        },
        view: (select) =>
          h.div.class(cn("grid justify-items-start", h.props.class)).children(
            SelectLabel(h, select, { class: h.props.hideLabel ? "sr-only" : undefined }).children(h.props.label),
            SelectTrigger(h, select).children(
              SelectValue(h, select).attr("lang", picked?.tag),
              SelectIcon(h, select)
            ),
            SelectPositioner(h, select).children(
              SelectPopup(h, select).children(
                ...languages.map((language) =>
                  SelectItem(h, select, { value: language.tag }).attr("lang", language.tag).children(
                    SelectItemText(h, select).children(language.name),
                    SelectItemIndicator(h, select, { value: language.tag })
                  )
                )
              )
            )
          )
      })
  }
})

/**
 * A control to pick the language the app is shown in. Each language is
 * named in itself, by `Intl.DisplayNames` ("English", "Português
 * (Brasil)"), with a `lang` attribute so a screen reader says it right.
 *
 * `variant: "select"` (the default) is a labelled select for a form, such
 * as onboarding's language step. `variant: "menu"` is a small button for a
 * header that opens a menu of languages.
 *
 * It never changes the page's language itself: on `onChange`, set the
 * app's language, the `lang` on `<html>` and the labels you pass around.
 */
export const LanguageSwitcher = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the switcher keeps whether its list is open under it. */
    readonly key: string
    /** The language in use, as a BCP 47 tag such as `"pt-BR"`. */
    readonly value: string
    /** The languages to offer, in the order shown, each by its BCP 47 tag. */
    readonly languages: ReadonlyArray<{ readonly tag: string }>
    /** The message to send with the tag of the language picked. Not sent when the one in use is picked again. */
    readonly onChange: (tag: string) => Msg
    /** `"select"`, a labelled select for a form, or `"menu"`, a button for a header that opens a menu. `"select"` by default. */
    readonly variant?: "select" | "menu" | undefined
    /** With `variant: "select"`, the form field's name, so the tag is sent with the form. */
    readonly name?: string | undefined
    /** With `variant: "select"`, hides the label from sight; a screen reader still hears it. For a step whose heading already says what to pick. */
    readonly hideLabel?: boolean | undefined
    /** Your own wording, such as a translation. See `LanguageSwitcherLabels`. */
    readonly labels?: Partial<LanguageSwitcherLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...languageSwitcherLabels, ...options.labels }
  // Each language once, and no blank tag: a repeated one would draw two items with the same key.
  const languages = options.languages
    .map(({ tag }) => tag.trim())
    .filter((tag, index, tags) => tag !== "" && tags.indexOf(tag) === index)
    .map((tag) => ({ tag, name: languageName(tag) }))
  const language = languages.find(({ tag }) => tag === options.value)?.name ?? languageName(options.value)
  return Switcher(h, {
    key: options.key,
    props: {
      variant: options.variant ?? "select",
      value: options.value,
      languages,
      label: labels.label,
      current: labels.current({ language }),
      dismiss: labels.dismiss,
      hideLabel: options.hideLabel === true,
      ...(options.name === undefined ? {} : { name: options.name }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: { Changed: ({ tag }) => options.onChange(tag) }
  })
}
