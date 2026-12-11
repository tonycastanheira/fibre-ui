import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { FileDrop } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { buttonVariants, type ButtonSize, type ButtonVariant } from "#ui/button"

/** The parts the kit's `FileDrop` hands its `view`: what the zone and the triggers take after `h`. */
export type FileDropParts = Component.Headless.Parts<typeof FileDrop>

/**
 * The area files can be dropped on: a dashed hairline box with its content
 * centred. While files are dragged over it, the border turns solid and brand
 * coloured over a brand wash. Always put a `FileDropTrigger` inside, since
 * dragging has no keyboard equivalent.
 */
export const FileDropZone = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: { readonly class?: string | undefined } = {}
) =>
  fileDrop.root(h.div.class(cn(
    "flex w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input bg-background px-6 py-8 text-center " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
      "data-[drag-over]:border-solid data-[drag-over]:border-brand data-[drag-over]:bg-brand-wash data-[disabled]:cursor-not-allowed data-[disabled]:border-muted-foreground/40 data-[disabled]:bg-muted",
    options.class
  )))

/** A 36px tile for an icon above the title. Decoration, hidden from screen readers. */
export const FileDropIcon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.span
    .attr("aria-hidden", "true")
    .class(cn("mb-1.5 flex size-9 items-center justify-center rounded-md border bg-muted text-muted-foreground [&_svg]:size-4", options.class))

/** The zone's main line, such as "Drop files here, or choose files". */
export const FileDropTitle = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.p.class(cn("m-0 text-[13px] font-medium text-foreground", options.class))

/** What is accepted, such as "Images or PDFs, up to 5 MiB each". */
export const FileDropHint = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.p.class(cn("m-0 text-xs text-muted-foreground", options.class))

/**
 * A native button that reads as a link in the title and opens the file
 * picker. Its hit area reaches 24px tall around the text. Make its text say
 * what it does, such as "choose files".
 */
export const FileDropTrigger = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: { readonly class?: string | undefined } = {}
) =>
  fileDrop.trigger(h.button.class(cn(
    "relative rounded-xs font-medium text-brand underline decoration-brand/40 decoration-1 underline-offset-[0.2em] " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:decoration-brand " +
      "after:absolute after:-inset-x-1 after:-inset-y-1.5 disabled:opacity-50 disabled:no-underline",
    options.class
  )))

/** A button that opens the file picker and takes dropped files too: a compact upload control with a button's height. */
export const FileDropButton = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: {
    /** The button's look, as `Button`'s `variant`. `outline` when left out. */
    readonly variant?: ButtonVariant | undefined
    /** The button's size, as `Button`'s `size`. */
    readonly size?: ButtonSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  fileDrop.root(fileDrop.trigger(h.button.class(cn(
    buttonVariants({ variant: options.variant ?? "outline", size: options.size }),
    "data-[drag-over]:border-brand data-[drag-over]:bg-brand-wash",
    options.class
  ))))
