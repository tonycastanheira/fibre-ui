import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { KbdGroup } from "#ui/kbd"

/** One shortcut: what it does and its keys, such as `["Mod", "K"]`. */
export type Shortcut = { readonly action: string; readonly keys: ReadonlyArray<string> }

const isMac = (): boolean =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform ?? navigator.userAgent)

/** One modifier key's word, on a Mac and elsewhere. */
type ModifierWords = { readonly mac: string; readonly other: string }

/** The words for `Mod`, `Alt` and `Shift`. */
type Modifiers = { readonly Mod: ModifierWords; readonly Alt: ModifierWords; readonly Shift: ModifierWords }

/** The words a shortcut list shows and says for the modifier keys. English by default. */
export type ShortcutListLabels = {
  /** `Mod`, `Alt` and `Shift` as shown on screen. */
  readonly shown: Modifiers
  /** `Mod`, `Alt` and `Shift` as a screen reader says them. */
  readonly spoken: Modifiers
  /** A shortcut's keys read as one, from the spoken names of its keys. */
  readonly keys: (options: { readonly keys: ReadonlyArray<string> }) => string
}

/** The English words of `ShortcutList`. */
export const shortcutListLabels: ShortcutListLabels = {
  shown: { Mod: { mac: "⌘", other: "Ctrl" }, Alt: { mac: "⌥", other: "Alt" }, Shift: { mac: "⇧", other: "Shift" } },
  spoken: { Mod: { mac: "Command", other: "Control" }, Alt: { mac: "Option", other: "Alt" }, Shift: { mac: "Shift", other: "Shift" } },
  keys: ({ keys }) => keys.join(" + ")
}

const modifiers = ["Mod", "Alt", "Shift"] as const
const modifierOf = (key: string) => modifiers.find((each) => each === key)

/**
 * The keyboard shortcuts of a page or an app, in titled groups, as a
 * description list: each action and its keys. `Mod` shows as ⌘ on a Mac and
 * Ctrl elsewhere, and a screen reader hears the key names, not the symbols.
 */
export const ShortcutList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The groups, in order, each with a `title` shown as a heading and its shortcuts. */
    readonly groups: ReadonlyArray<{ readonly title: string; readonly shortcuts: ReadonlyArray<Shortcut> }>
    /** Shows and says the Mac's keys (⌘, ⌥, ⇧) for `Mod`, `Alt` and `Shift`. Defaults to the browser's platform. */
    readonly mac?: boolean | undefined
    /** The level of each group's heading: 2, 3 or 4. One below the heading the list sits under; 3 by default. */
    readonly headingLevel?: 2 | 3 | 4 | undefined
    /** Its words, for another language. Any left out stay English; see `shortcutListLabels`. */
    readonly labels?: Partial<ShortcutListLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  const platform = (options.mac ?? isMac()) ? "mac" : "other"
  const labels = { ...shortcutListLabels, ...options.labels }
  const word = (words: Modifiers, key: string) => {
    const modifier = modifierOf(key)
    return modifier === undefined ? key : words[modifier][platform]
  }
  return h.div.class(cn("grid gap-5 text-[13px]", options.class)).children(
    ...options.groups.map((group) =>
      h.section.class("grid gap-2").children(
        heading.class("m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase").children(group.title),
        h.dl.class("m-0 grid gap-1.5").children(
          ...group.shortcuts.map((shortcut) =>
            h.div.class("flex items-center justify-between gap-4").children(
              h.dt.children(shortcut.action),
              h.dd.class("m-0").children(
                h.span.class("sr-only").children(labels.keys({ keys: shortcut.keys.map((key) => word(labels.spoken, key)) })),
                KbdGroup(h, { keys: shortcut.keys.map((key) => word(labels.shown, key)) }).attr("aria-hidden", "true")
              )
            )
          )
        )
      )
    )
  )
}
