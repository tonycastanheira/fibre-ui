import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ToggleGroup } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { toggleVariants, type ToggleSize, type ToggleVariant } from "#ui/toggle"

/** What the kit's `ToggleGroup` hands its `view`: the parts to draw it with. */
export type ToggleGroupParts = Component.Headless.Parts<typeof ToggleGroup>

/** How the items look: `default` keeps them apart and borderless, `outline` joins them into one bordered control. */
export type ToggleGroupVariant = ToggleVariant

/** Every item's size: `sm` 28px, `default` 34px, `lg` 40px. */
export type ToggleGroupSize = ToggleSize

/**
 * The row the items sit in, a `role="group"`:
 * `ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Text style").children(…)`.
 * Name it with an `aria-label`. Give its items the same `variant` and `size`:
 * `const look = { variant: "outline", size: "sm" } as const`, then
 * `ToggleGroupRoot(h, group, look)` and `ToggleGroupItem(h, group, { ...look, value })`.
 */
export const ToggleGroupRoot = <Msg>(
  h: Html.H<Msg>,
  group: ToggleGroupParts,
  options: {
    /** How the items look: `default` keeps them apart with no border until pressed, `outline` joins them into one bordered control. `default` when left out. */
    readonly variant?: ToggleGroupVariant | undefined
    /** Every item's size: `sm` 28px, `default` 34px, `lg` 40px. `default` when left out. */
    readonly size?: ToggleGroupSize | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const look = { variant: options.variant ?? "default", size: options.size ?? "default" }
  const vertical = group.orientation === "vertical"
  return group.root(
    h.div
      .class(cn(
        "flex w-fit",
        vertical ? "flex-col items-stretch" : "items-center",
        look.variant === "outline" ? "rounded-md shadow-sm" : "gap-1",
        options.class
      ))
      .attrs({ "data-variant": look.variant, "data-size": look.size })
  )
}

/**
 * One toggle in the group, drawn for the entry of the group's `items` with
 * the same `value`: `ToggleGroupItem(h, group, { value: "bold" }).attr("aria-label", "Bold")`.
 * It is a native `<button>` with `aria-pressed`.
 */
export const ToggleGroupItem = <Msg>(
  h: Html.H<Msg>,
  group: ToggleGroupParts,
  options: {
    /** Which entry of the group's `items` this item is drawn for. It must be one of them. */
    readonly value: string
    readonly class?: string | undefined
    /** The look, the same as the root's: `default` or `outline`. `default` when left out. */
    readonly variant?: ToggleGroupVariant | undefined
    /** The size, the same as the root's. `default` when left out. */
    readonly size?: ToggleGroupSize | undefined
  }
) => {
  const variant = options.variant ?? "default"
  const vertical = group.orientation === "vertical"
  // In an outline group the items share their borders and keep only the
  // group's outer corners; a focused item is raised so its outline shows.
  const joined = variant !== "outline"
    ? ""
    : vertical
    ? "relative rounded-none shadow-none first:rounded-t-md last:rounded-b-md not-first:border-t-0 focus-visible:z-10"
    : "relative rounded-none shadow-none first:rounded-s-md last:rounded-e-md not-first:border-s-0 focus-visible:z-10"
  return group.item({
    element: h.button.class(toggleVariants({
      variant,
      size: options.size ?? "default",
      class: cn(joined, options.class)
    })),
    value: options.value
  })
}
