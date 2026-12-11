import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { KbdGroup } from "#ui/kbd"

/** One shortcut: what it does and its keys, such as `["Mod", "K"]`. */
export type Shortcut = { readonly action: string; readonly keys: ReadonlyArray<string> }

const isMac = (): boolean =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform ?? navigator.userAgent)

const symbols = { Mod: { mac: "⌘", other: "Ctrl" }, Alt: { mac: "⌥", other: "Alt" }, Shift: { mac: "⇧", other: "Shift" } } as const

const spoken = { Mod: { mac: "Command", other: "Control" }, Alt: { mac: "Option", other: "Alt" }, Shift: { mac: "Shift", other: "Shift" } } as const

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
    readonly class?: string | undefined
  }
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  const platform = (options.mac ?? isMac()) ? "mac" : "other"
  const show = (key: string) => key in symbols ? symbols[key as keyof typeof symbols][platform] : key
  const say = (key: string) => key in spoken ? spoken[key as keyof typeof spoken][platform] : key
  return h.div.class(cn("grid gap-5 text-[13px]", options.class)).children(
    ...options.groups.map((group) =>
      h.section.class("grid gap-2").children(
        heading.class("m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase").children(group.title),
        h.dl.class("m-0 grid gap-1.5").children(
          ...group.shortcuts.map((shortcut) =>
            h.div.class("flex items-center justify-between gap-4").children(
              h.dt.children(shortcut.action),
              h.dd.class("m-0").children(
                h.span.class("sr-only").children(shortcut.keys.map(say).join(" + ")),
                KbdGroup(h, shortcut.keys.map(show)).attr("aria-hidden", "true")
              )
            )
          )
        )
      )
    )
  )
}
