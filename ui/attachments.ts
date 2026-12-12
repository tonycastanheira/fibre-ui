import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { File, Image, X } from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"

/**
 * What the model keeps about one file: plain facts, not the `File`. Send the
 * `File` itself to a Command that uploads it, and update `progress` and
 * `state` from there.
 */
export const Attachment = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  size: Schema.Number,
  /** The MIME type, such as `image/png`, for the icon. */
  type: Schema.optionalKey(Schema.String),
  state: Schema.Literals(["uploading", "ready", "failed"]),
  /** From 0 to 1 while uploading; without it the bar shows no amount. */
  progress: Schema.optionalKey(Schema.Number)
})

export type Attachment = typeof Attachment.Type

/**
 * `1536` → `"1.5 KB"`, in the base the operating systems show files in. The
 * number is written for `locale` (`"1,5 KB"` in `pt-BR`), the browser's when
 * left out.
 */
export const formatBytes = (bytes: number, options: { readonly locale?: string | undefined } = {}): string => {
  const units = ["B", "KB", "MB", "GB", "TB"]
  const power = bytes <= 0 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = bytes / 1024 ** power
  const digits = power === 0 ? 0 : value < 10 ? 1 : 0
  const number = new Intl.NumberFormat(options.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })
  return `${number.format(value)} ${units[power]}`
}

/** An attachment's facts from a `File`, ready to upload. */
export const attachmentOf = (file: { readonly name: string; readonly size: number; readonly type: string }, id: string): Attachment => ({
  id,
  name: file.name,
  size: file.size,
  ...(file.type === "" ? {} : { type: file.type }),
  state: "uploading"
})

/** Every piece of text the attachments show or say to a screen reader. Pass your own to translate it. */
export type AttachmentsLabels = {
  /** Names the list. Not shown. */
  readonly list: string
  /** A file's remove button, named for the file. */
  readonly remove: (options: { readonly name: string }) => string
  /** A file's upload bar, named for the file. */
  readonly uploading: (options: { readonly name: string }) => string
  /** Shown in place of the size when an upload failed. */
  readonly failed: string
}

/** The English defaults. */
export const attachmentsLabels: AttachmentsLabels = {
  list: "Attachments",
  remove: ({ name }) => `Remove ${name}`,
  uploading: ({ name }) => `Uploading ${name}`,
  failed: "Upload failed"
}

const iconOf = (type: string | undefined) => (type?.startsWith("image/") === true ? Image : File)

/**
 * Files attached to a message, as chips: an icon for the kind, the name and
 * size, and a bar while uploading. A failed upload says so in words, not
 * only colour. With `onRemove`, each chip has a button that removes it, named
 * for the file ("Remove notes.pdf").
 */
export const Attachments = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The files, in order. With none, it renders an empty, hidden element. */
    readonly items: ReadonlyArray<Attachment>
    /** Names the list for a screen reader; `labels.list` ("Attachments") by default. Not shown. */
    readonly label?: string | undefined
    /** The message to send when a file's remove button is pressed. Without it, there are no remove buttons. */
    readonly onRemove?: ((id: string) => Msg) | undefined
    /** The words it uses, to translate them: the list's name, the remove button's name, the upload bar's name, and the text shown for a failed upload. */
    readonly labels?: Partial<AttachmentsLabels> | undefined
    /** The language for file sizes, a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...attachmentsLabels, ...options.labels }
  const onRemove = options.onRemove
  return options.items.length === 0
    ? h.div.attr("hidden", "")
    : h.ul.attr("role", "list")
      .class(cn("m-0 flex list-none flex-wrap gap-2 p-0", options.class))
      .attrs({ "aria-label": options.label ?? labels.list, "data-attachments": "" })
      .children(
        ...options.items.map((item) =>
          h.li
            .class(cn(
              "relative flex max-w-60 items-center gap-2 overflow-hidden rounded-md border bg-card py-1.5 ps-2 text-xs",
              onRemove === undefined ? "pe-2.5" : "pe-1",
              item.state === "failed" && "border-agent-failed/50 bg-agent-failed-wash"
            ))
            .attrs({ "data-attachment": item.id, "data-state": item.state })
            .children(
              Icon(h, {
                icon: iconOf(item.type),
                class: cn("size-4 shrink-0", item.state === "failed" ? "text-agent-failed" : "text-muted-foreground")
              }),
              h.span.class("grid min-w-0").children(
                h.span.class("truncate font-medium").attr("title", item.name).children(item.name),
                h.span.class(item.state === "failed" ? "text-foreground/80" : "text-muted-foreground").children(
                  item.state === "failed" ? labels.failed : formatBytes(item.size, { locale: options.locale })
                )
              ),
              onRemove === undefined
                ? ""
                : h.button
                  .class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "ms-auto size-6 shrink-0" }))
                  .attrs({ type: "button", "aria-label": labels.remove({ name: item.name }), title: labels.remove({ name: item.name }) })
                  .on("click", () => onRemove(item.id))
                  .children(
                    Icon(h, { icon: X, class: "size-3.5" })
                  ),
              item.state === "uploading"
                ? h.span
                  .class("absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-muted")
                  .attrs({
                    role: "progressbar",
                    "aria-label": labels.uploading({ name: item.name }),
                    ...(item.progress === undefined ? {} : { "aria-valuenow": String(Math.round(item.progress * 100)), "aria-valuemin": "0", "aria-valuemax": "100" })
                  })
                  .children(
                    h.span
                      .class(cn("block h-full bg-brand", item.progress === undefined && "w-1/3 motion-safe:animate-indeterminate"))
                      .style(item.progress === undefined ? {} : { width: `${Math.round(item.progress * 100)}%` })
                  )
                : ""
            )
        )
      )
}
