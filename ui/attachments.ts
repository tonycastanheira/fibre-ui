import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"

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

/** `1536` → `"1.5 KB"`, in the base the operating systems show files in. */
export const formatBytes = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB", "TB"]
  const power = bytes <= 0 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = bytes / 1024 ** power
  return `${power === 0 ? value : value.toFixed(value < 10 ? 1 : 0)} ${units[power]}`
}

/** An attachment's facts from a `File`, ready to upload. */
export const attachmentOf = (file: { readonly name: string; readonly size: number; readonly type: string }, id: string): Attachment => ({
  id,
  name: file.name,
  size: file.size,
  ...(file.type === "" ? {} : { type: file.type }),
  state: "uploading"
})

const iconPath = (type: string | undefined) =>
  type?.startsWith("image/") === true
    ? "M3 3.5h10v9H3zM3 10.5l3-3 3 3 1.5-1.5 2.5 2.5M10.5 6.5v.01"
    : "M4 2.5h5l3 3v8H4zM9 2.5v3h3"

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
    /** Names the list for a screen reader; "Attachments" by default. Not shown. */
    readonly label?: string | undefined
    /** The message to send when a file's remove button is pressed. Without it, there are no remove buttons. */
    readonly onRemove?: ((id: string) => Msg) | undefined
    /** The words it uses, to translate them: the remove button's name, the upload bar's name, and the text shown for a failed upload. */
    readonly labels?: {
      readonly remove?: (name: string) => string
      readonly uploading?: (name: string) => string
      readonly failed?: string
    } | undefined
    readonly class?: string | undefined
  }
) => {
  const remove = options.labels?.remove ?? ((name: string) => `Remove ${name}`)
  const uploading = options.labels?.uploading ?? ((name: string) => `Uploading ${name}`)
  const onRemove = options.onRemove
  return options.items.length === 0
    ? h.div.attr("hidden", "")
    : h.ul.attr("role", "list")
      .class(cn("m-0 flex list-none flex-wrap gap-2 p-0", options.class))
      .attrs({ "aria-label": options.label ?? "Attachments", "data-attachments": "" })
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
              h.svg
                .class(cn("size-4 shrink-0", item.state === "failed" ? "text-agent-failed" : "text-muted-foreground"))
                .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
                .children(h.path.attrs({ d: iconPath(item.type), fill: "none", stroke: "currentColor", "stroke-width": "1.3", "stroke-linejoin": "round" })),
              h.span.class("grid min-w-0").children(
                h.span.class("truncate font-medium").attr("title", item.name).children(item.name),
                h.span.class(item.state === "failed" ? "text-foreground/80" : "text-muted-foreground").children(
                  item.state === "failed" ? (options.labels?.failed ?? "Upload failed") : formatBytes(item.size)
                )
              ),
              onRemove === undefined
                ? ""
                : h.button
                  .class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "ms-auto size-6 shrink-0" }))
                  .attrs({ type: "button", "aria-label": remove(item.name), title: remove(item.name) })
                  .on("click", () => onRemove(item.id))
                  .children(
                    h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                      h.path.attrs({ d: "M4.5 4.5l7 7M11.5 4.5l-7 7", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
                    )
                  ),
              item.state === "uploading"
                ? h.span
                  .class("absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-muted")
                  .attrs({
                    role: "progressbar",
                    "aria-label": uploading(item.name),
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
