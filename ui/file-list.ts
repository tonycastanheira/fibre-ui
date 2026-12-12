import type { Renderer } from "effect/ui"
import { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import type { IconNode } from "lucide"
import {
  CircleAlert,
  CircleCheck,
  Clock,
  File,
  FileImage,
  FileText,
  FileType,
  FileVideo,
  Hourglass,
  Link,
  Presentation,
  RotateCw,
  Upload,
  X
} from "lucide"
import { cn } from "#lib/cn"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack } from "#ui/progress"

/** Where a file has got: waiting its turn, being sent, being read by the server, done, or stopped by an error. */
export type FileListItemState = "queued" | "uploading" | "processing" | "ready" | "failed"

/** What a file is, which picks its icon. `url` is a web page added by its address. */
export type FileListItemKind = "pdf" | "docx" | "pptx" | "image" | "video" | "url" | "other"

/** One row of the list: a file or a web page the app is taking in. */
export type FileListItem = {
  /** Unique in the list: it names the row's remove button. */
  readonly id: string
  /** The file's name, such as "Onboarding handbook.pdf", or the page title for a URL. */
  readonly name: string
  /** What it is, which picks its icon. */
  readonly kind: FileListItemKind
  /** Its size in bytes. Leave it out for URLs. */
  readonly size?: number | undefined
  /** Where it has got. */
  readonly state: FileListItemState
  /** How far it has got, from 0 to 1, while uploading or processing. Leave it out when unknown, and the bar slides instead. */
  readonly progress?: number | undefined
  /** A line from the app beside the state, such as "Reading page 12 of 30". */
  readonly detail?: string | undefined
  /** Why it failed, in the app's words, when the state is `failed`. */
  readonly error?: string | undefined
}

/** Every piece of text the list shows or says to a screen reader. Pass your own to translate it. */
export type FileListLabels = {
  readonly queued: string
  readonly uploading: string
  readonly processing: string
  readonly ready: string
  readonly failed: string
  /** The name of each kind's icon. */
  readonly kinds: { readonly [Kind in FileListItemKind]: string }
  /** The remove button's name. */
  readonly remove: (options: { readonly name: string }) => string
  /** The retry button's name. */
  readonly retry: (options: { readonly name: string }) => string
  /** The progress bar's name while uploading. */
  readonly uploadingBar: (options: { readonly name: string }) => string
  /** The progress bar's name while processing. */
  readonly processingBar: (options: { readonly name: string }) => string
  /** Said once when a file turns ready. */
  readonly announceReady: (options: { readonly name: string }) => string
  /** Said once when a file fails, with its error when there is one. */
  readonly announceFailed: (options: { readonly name: string; readonly error: string | undefined }) => string
}

/** The English defaults. */
export const fileListLabels: FileListLabels = {
  queued: "Waiting",
  uploading: "Uploading",
  processing: "Processing",
  ready: "Ready",
  failed: "Failed",
  kinds: {
    pdf: "PDF",
    docx: "Word document",
    pptx: "Slides",
    image: "Image",
    video: "Video",
    url: "Web page",
    other: "File"
  },
  remove: ({ name }) => `Remove ${name}`,
  retry: ({ name }) => `Retry ${name}`,
  uploadingBar: ({ name }) => `${name}, uploading`,
  processingBar: ({ name }) => `${name}, processing`,
  announceReady: ({ name }) => `${name} is ready`,
  announceFailed: ({ error, name }) => (error === undefined ? `${name} failed` : `${name} failed: ${error}`)
}

const kindIcons: { readonly [Kind in FileListItemKind]: IconNode } = {
  pdf: FileText,
  docx: FileType,
  pptx: Presentation,
  image: FileImage,
  video: FileVideo,
  url: Link,
  other: File
}

const stateIcons: { readonly [State in FileListItemState]: IconNode } = {
  queued: Clock,
  uploading: Upload,
  processing: Hourglass,
  ready: CircleCheck,
  failed: CircleAlert
}

const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const

/**
 * A size in bytes as a person reads it, in the largest unit that keeps it at
 * 1 or more, with at most one decimal: `2.4 MB` in English, `2,4 MB` in
 * Brazilian Portuguese. Units go up in thousands, as their names say.
 */
export const formatFileSize = (options: {
  /** The size in bytes. */
  readonly bytes: number
  /** A BCP 47 tag such as "pt-BR". The browser's when left out. */
  readonly locale?: string | undefined
}): string => {
  const step = Math.max(0, Math.min(units.length - 1, Math.floor(Math.log10(Math.max(options.bytes, 1)) / 3)))
  return new Intl.NumberFormat(options.locale, {
    style: "unit",
    unit: units[step],
    // The short form of a byte is "byte" whatever the count, so bytes are spelt out.
    unitDisplay: step === 0 ? "long" : "short",
    maximumFractionDigits: step === 0 ? 0 : 1
  }).format(options.bytes / 1000 ** step)
}

const RemoveButton = Html.ref("FileListRemove", "button")

/** The remove button of the row `id` in the file list mounted with `key`. */
export const fileListRemoveRef = (options: {
  /** The list's `key`. */
  readonly key: string
  /** The row's `id`. */
  readonly id: string
}): Renderer.Ref<HTMLButtonElement> => RemoveButton.at(options.key).at(options.id)

/**
 * Where focus goes when the row `id` is removed: the remove button of the row
 * after it, or of the row before it when it was the last. `undefined` when no
 * row is left: then focus the element before the list, such as the file
 * picker's button. Call it with the items as they were before the removal:
 *
 * ```ts
 * Removed: ($, { id }) => {
 *   const next = fileListFocusAfterRemove({ key: "sources", items: $.model.items, id })
 *   const model = { ...$.model, items: $.model.items.filter((item) => item.id !== id) }
 *   return next === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref: next }).pipe(Command.asNoop))
 * }
 * ```
 */
export const fileListFocusAfterRemove = (options: {
  /** The list's `key`. */
  readonly key: string
  /** The rows before the removal. */
  readonly items: ReadonlyArray<{ readonly id: string }>
  /** The row being removed. */
  readonly id: string
}): Renderer.Ref<HTMLButtonElement> | undefined => {
  const at = options.items.findIndex((item) => item.id === options.id)
  const next = options.items[at + 1] ?? (at > 0 ? options.items[at - 1] : undefined)
  return at === -1 || next === undefined ? undefined : fileListRemoveRef({ key: options.key, id: next.id })
}

/**
 * The files a person has added and how far the app has got with each, one
 * row per file: a type icon, the name (cut short, in full on hover), the
 * size, the state in words with an icon, and a bar while uploading or
 * processing. Put it under a `FileDropZone`; it keeps no state, so update
 * `items` as the server reports.
 *
 * A polite live region says once when a file turns ready or fails, never as
 * the bar moves. With no items it draws nothing, and takes no space: only the
 * live region stays, unseen, so it is ready to speak when files arrive.
 */
export const FileList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it names the refs `fileListRemoveRef` and `fileListFocusAfterRemove` return. */
    readonly key: string
    /** The list's name, such as "Sources". */
    readonly label: string
    /** The rows, in order. */
    readonly items: ReadonlyArray<FileListItem>
    /** Shows a remove button on every row, which sends this with the row's `id`. Move focus with `fileListFocusAfterRemove`. */
    readonly onRemove?: ((id: string) => Msg) | undefined
    /** Shows a retry button on failed rows, which sends this with the row's `id`. */
    readonly onRetry?: ((id: string) => Msg) | undefined
    /** A BCP 47 tag such as "pt-BR", for sizes and percentages. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording, such as a translation. English when left out. */
    readonly labels?: Partial<FileListLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...fileListLabels, ...options.labels }
  const percent = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 })
  const { onRemove, onRetry } = options

  const bar = (item: FileListItem, name: string) =>
    Progress(h, {
      key: `file-list-${options.key}-${item.id}`,
      props: item.progress === undefined
        ? { value: null }
        : { value: item.progress * 100, valueText: percent.format(item.progress) },
      view: (progress) =>
        ProgressRoot(h, progress, { size: "sm", class: "grid-cols-1" }).children(
          ProgressLabel(h, progress, { class: "sr-only" }).children(name),
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
    })

  const row = (item: FileListItem) => {
    const failed = item.state === "failed"
    return h.li
      .key(item.id)
      .class("flex min-w-0 items-start gap-3 rounded-md border bg-card px-3 py-2.5")
      .attrs({ "data-row": item.id, "data-state": item.state })
      .children(
        h.span
          .class("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground")
          .children(Icon(h, { icon: kindIcons[item.kind], label: labels.kinds[item.kind] })),
        h.div.class("grid min-w-0 flex-1 gap-1").children(
          h.div.class("flex min-w-0 items-baseline gap-2").children(
            h.span.class("min-w-0 truncate font-medium text-foreground").attr("title", item.name).attr("data-name", "").children(item.name),
            item.size === undefined
              ? null
              : h.span.class("shrink-0 text-xs text-muted-foreground tabular-nums").children(formatFileSize({ bytes: item.size, locale: options.locale }))
          ),
          h.p
            .class(cn("m-0 flex min-w-0 items-start gap-1.5 text-xs", failed ? "text-destructive" : "text-muted-foreground"))
            .attr("data-status", "")
            .children(
              Icon(h, {
                icon: stateIcons[item.state],
                class: cn("mt-px size-3.5", item.state === "ready" && "text-success")
              }),
              h.span.class("min-w-0").children(
                h.span.class(cn("font-medium", !failed && "text-foreground")).children(labels[item.state]),
                failed && item.error !== undefined
                  ? h.span.attr("data-error", "").children(" ", item.error)
                  : null,
                !failed && item.detail !== undefined
                  ? h.span.attr("data-detail", "").children(" ", item.detail)
                  : null
              )
            ),
          item.state === "uploading"
            ? bar(item, labels.uploadingBar({ name: item.name }))
            : item.state === "processing"
            ? bar(item, labels.processingBar({ name: item.name }))
            : null
        ),
        failed && onRetry !== undefined
          ? Button(h, {
            variant: "ghost",
            size: "icon-sm",
            element: h.button.attr("aria-label", labels.retry({ name: item.name })),
            onPress: onRetry(item.id)
          }).children(Icon(h, { icon: RotateCw }))
          : null,
        onRemove === undefined
          ? null
          : Button(h, {
            variant: "ghost",
            size: "icon-sm",
            element: h.button
              .ref(fileListRemoveRef({ key: options.key, id: item.id }))
              .attr("aria-label", labels.remove({ name: item.name })),
            onPress: onRemove(item.id)
          }).children(Icon(h, { icon: X }))
      )
  }

  // One line per file that is ready or has failed, keyed by file and state,
  // so a screen reader reads each new line once, as it is added, and a bar
  // moving changes nothing here.
  const said = options.items.flatMap((item) =>
    item.state === "ready"
      ? [{ key: `${item.id}:ready`, text: labels.announceReady({ name: item.name }) }]
      : item.state === "failed"
      ? [{ key: `${item.id}:failed`, text: labels.announceFailed({ name: item.name, error: item.error }) }]
      : []
  )

  const empty = options.items.length === 0
  return h.div.class(cn(empty ? "contents" : "grid min-w-0 gap-1.5 text-[13px]", options.class)).attr("data-file-list", options.key).children(
    empty
      ? null
      : h.ul
        .class("m-0 grid min-w-0 list-none gap-1.5 p-0")
        .attrs({ role: "list", "aria-label": options.label })
        .children(...options.items.map(row)),
    h.div
      .class("sr-only")
      .attrs({ role: "status", "aria-live": "polite", "aria-atomic": "false", "aria-relevant": "additions" })
      .children(...said.map((line) => h.p.key(line.key).children(line.text)))
  )
}
