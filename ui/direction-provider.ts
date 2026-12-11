import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { DirectionProvider } from "effect/ui/kit"
import { cn } from "#lib/cn"

export type DirectionProviderParts = Component.Headless.Parts<typeof DirectionProvider>

/**
 * The element a `DirectionProvider` wraps, with its `dir` set to match, so
 * the browser lays the text out the same way the components inside read
 * their keys: `DirectionProvider(h, { props: { direction: "rtl" }, view: (provider) => DirectionRegion(h, provider).children(...) })`.
 * The kit's provider writes no `dir` of its own; this does.
 */
export const DirectionRegion = <Msg>(h: Html.H<Msg>, provider: DirectionProviderParts, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(options.class)).attr("dir", provider.direction)
