import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ToastItem, ToastProvider } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { CircleCheck, CircleX, type IconNode, Info, LoaderCircle, TriangleAlert, X } from "lucide"
import { Icon } from "#ui/icon"

/** What the kit's `ToastProvider` hands its `view`: the toasts and the parts these functions style. */
export type ToastProviderParts = Component.Headless.Parts<typeof ToastProvider>

/** The corner or edge of the screen the stack sits at. */
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"

/** Every piece of text the toasts say to a screen reader. */
export type ToastLabels = {
  /** Names the stack when no `label` is given. */
  readonly notifications: string
  /** Names each toast's close button. */
  readonly close: string
}

/** The English defaults. */
export const toastLabels: ToastLabels = {
  notifications: "Notifications",
  close: "Close"
}

// The viewport is a popover: `inset-auto`, `m-0`, `border-0`, `p-1` and
// `bg-transparent` undo the box the browser gives one.
const positions: Record<ToastPosition, string> = {
  "top-left": "top-4 left-4 flex-col",
  "top-center": "inset-x-0 top-4 mx-auto flex-col",
  "top-right": "top-4 right-4 flex-col",
  "bottom-left": "bottom-4 left-4 flex-col-reverse",
  "bottom-center": "inset-x-0 bottom-4 mx-auto flex-col-reverse",
  "bottom-right": "bottom-4 right-4 flex-col-reverse"
}

/**
 * The stack the toasts sit in: a landmark region named by `label`, or
 * "Notifications" by default, and a
 * polite live region. It is 356px wide, never wider than the screen less
 * 2rem, and scrolls when the toasts are taller than the screen. The newest
 * toast is nearest the edge.
 */
export const ToastViewport = <Msg>(
  h: Html.H<Msg>,
  toastProvider: ToastProviderParts,
  options: {
    readonly class?: string | undefined
    /**
     * The corner or edge the stack sits at: `"top-left"`, `"top-center"`,
     * `"top-right"`, `"bottom-left"`, `"bottom-center"` or `"bottom-right"`.
     * `"bottom-right"` when left out.
     */
    readonly position?: ToastPosition | undefined
    /** Names the stack for a screen reader. `labels.notifications` when left out; give each stack on a page its own. */
    readonly label?: string | undefined
    /** Replaces the text it says to a screen reader, key by key, such as for another language. `toastLabels` when left out. */
    readonly labels?: Partial<ToastLabels> | undefined
  } = {}
) => {
  const position = options.position ?? "bottom-right"
  const labels = { ...toastLabels, ...options.labels }
  return toastProvider.viewport(h.div.class(cn(
    "group/toasts fixed inset-auto m-0 flex max-h-[calc(100dvh-2rem)] w-[356px] max-w-[calc(100vw-2rem)] gap-2",
    "overflow-y-auto overscroll-contain border-0 bg-transparent p-1 text-foreground",
    positions[position],
    options.class
  )).attrs({ "data-position": position, "aria-label": options.label ?? labels.notifications }))
}

/**
 * One toast: a floating card with a hairline border and the float shadow. It
 * slides in from the stack's edge and fades, and shrinks and fades as it
 * closes. A toast past the provider's `limit` is hidden until newer ones close.
 * It follows a swipe when the provider allows one.
 */
export const Toast = <Msg>(h: Html.H<Msg>, toastProvider: ToastProviderParts, toast: ToastItem) =>
  toastProvider.root({
    element: h.div.class(
      "relative flex w-full shrink-0 items-start gap-3 rounded-md border bg-popover p-3 pe-10 text-[13px] text-popover-foreground shadow-float " +
        "translate-x-[var(--toast-swipe-movement-x,0px)] translate-y-[var(--toast-swipe-movement-y,0px)] " +
        "transition-[opacity,translate,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none " +
        "data-[starting-style]:translate-y-6 data-[starting-style]:opacity-0 group-data-[position^=top]/toasts:data-[starting-style]:-translate-y-6 " +
        "data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[limited]:hidden"
    ),
    toast
  })

/** The row inside a toast that holds its icon and text. */
export const ToastContent = <Msg>(h: Html.H<Msg>, toastProvider: ToastProviderParts, toast: ToastItem) =>
  toastProvider.content({ element: h.div.class("flex min-w-0 flex-1 items-start gap-3"), toast })

/** The title and description, stacked. */
export const ToastText = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("grid min-w-0 flex-1 gap-0.5", options.class))

/** The toast's title, drawn from `toast.title`. It names the toast for a screen reader. */
export const ToastTitle = <Msg>(h: Html.H<Msg>, toastProvider: ToastProviderParts, toast: ToastItem) =>
  toastProvider.title({ element: h.div.class("font-medium"), toast }).children(toast.title ?? "")

/** The line under the title, drawn from `toast.description`. It describes the toast for a screen reader. */
export const ToastDescription = <Msg>(h: Html.H<Msg>, toastProvider: ToastProviderParts, toast: ToastItem) =>
  toastProvider.description({ element: h.div.class("text-muted-foreground"), toast }).children(toast.description ?? "")

/**
 * A small outlined button for the toast's own action, such as Undo. Add its
 * label and its message: `.children("Undo").on("click", Msg.Undid())`.
 */
export const ToastAction = <Msg>(h: Html.H<Msg>, toastProvider: ToastProviderParts, toast: ToastItem) =>
  toastProvider.action({
    element: h.button.class(
      "inline-flex h-7 shrink-0 items-center justify-center rounded-md border bg-background px-2.5 text-xs font-medium shadow-sm " +
        "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground"
    ),
    toast
  })

/**
 * A close button with a cross, named "Close", in the toast's top end corner.
 * The cross is 14px; the button is 24px square, the minimum target size.
 */
export const ToastClose = <Msg>(
  h: Html.H<Msg>,
  toastProvider: ToastProviderParts,
  toast: ToastItem,
  options: {
    /** Replaces the button's name, such as for another language. `toastLabels` when left out. */
    readonly labels?: Partial<ToastLabels> | undefined
  } = {}
) =>
  toastProvider.close({
    element: h.button.class(
      "absolute end-2 top-2 inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground " +
        "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground"
    ),
    toast
  })
    .attr("aria-label", options.labels?.close ?? toastLabels.close)
    .children(
      Icon(h, { icon: X, class: "size-3.5" })
    )

// Each type's icon differs in shape as well as colour.
const icons: Record<string, { readonly tone: string; readonly icon: IconNode }> = {
  success: { tone: "text-success", icon: CircleCheck },
  error: { tone: "text-destructive", icon: CircleX },
  warning: { tone: "text-warning", icon: TriangleAlert },
  info: { tone: "text-brand", icon: Info }
}

/**
 * The icon for the toast's `type`: a tick for `"success"`, a cross for
 * `"error"`, a triangle for `"warning"`, an "i" for `"info"` and a turning
 * spinner for `"loading"`. Any other type draws nothing. Hidden from screen
 * readers: the title says what happened.
 */
export const ToastIcon = <Msg>(h: Html.H<Msg>, toast: ToastItem) => {
  const icon = toast.type === undefined ? undefined : icons[toast.type]
  const loading = toast.type === "loading"
  const tone = loading ? "text-muted-foreground" : icon?.tone ?? "hidden"
  return h.span
    .class(cn("mt-px inline-flex size-4 shrink-0", tone))
    .attrs({ "aria-hidden": "true", "data-type": toast.type })
    .children(
      loading
        ? Icon(h, { icon: LoaderCircle, class: "animate-spin motion-reduce:animate-none" })
        : icon === undefined
        ? ""
        : Icon(h, { icon: icon.icon })
    )
}

/**
 * The whole stack, ready to use: draw it once inside the kit's
 * `ToastProvider`, after the app. Each toast shows its icon, title and
 * description, and a close button unless it is loading.
 */
export const Toaster = <Msg>(
  h: Html.H<Msg>,
  toastProvider: ToastProviderParts,
  options: {
    readonly class?: string | undefined
    /** The corner or edge the stack sits at. `"bottom-right"` when left out. */
    readonly position?: ToastPosition | undefined
    /** Names the stack for a screen reader. `labels.notifications` when left out; give each stack on a page its own. */
    readonly label?: string | undefined
    /** Replaces the text it says to a screen reader, key by key, such as for another language. `toastLabels` when left out. */
    readonly labels?: Partial<ToastLabels> | undefined
  } = {}
) =>
  ToastViewport(h, toastProvider, options).children(
    ...toastProvider.toasts.map((toast) =>
      Toast(h, toastProvider, toast).children(
        ToastContent(h, toastProvider, toast).children(
          ToastIcon(h, toast),
          ToastText(h).children(
            ToastTitle(h, toastProvider, toast),
            toast.description === undefined ? "" : ToastDescription(h, toastProvider, toast)
          )
        ),
        toast.type === "loading" ? "" : ToastClose(h, toastProvider, toast, { labels: options.labels })
      )
    )
  )
