import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Avatar } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Avatar` passes to its `view`. */
export type AvatarParts = Component.Headless.Parts<typeof Avatar>

/** How big an avatar is: `xs` 24px, `sm` 32px, `md` 40px, `lg` 48px, `xl` 64px. */
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl"

/** An avatar's corners: a `circle`, `rounded` with the theme's radius, or `square`. */
export type AvatarShape = "circle" | "rounded" | "square"

/** An avatar's colours without a picture: `default` muted grey, `brand` the soft brand colour. */
export type AvatarVariant = "default" | "brand"

/** What `AvatarStatus` shows: `online`, `away` or `offline`. */
export type AvatarStatusValue = "online" | "away" | "offline"

/** What the avatar parts say to a screen reader. Pass your own to translate them. */
export type AvatarLabels = {
  /** What `AvatarCount` says in place of "+3". */
  readonly more: (options: { readonly count: number }) => string
  /** What `AvatarStatus` says for each status. */
  readonly online: string
  readonly away: string
  readonly offline: string
}

/** The English defaults. */
export const avatarLabels: AvatarLabels = {
  more: ({ count }) => `${count} more`,
  online: "online",
  away: "away",
  offline: "offline"
}

const sizes: Record<AvatarSize, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-[13px]",
  lg: "size-12 text-sm",
  xl: "size-16 text-lg"
}

const shapes: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-md",
  square: "rounded-none"
}

const variants: Record<AvatarVariant, string> = {
  default: "bg-muted text-muted-foreground",
  brand: "bg-brand-soft text-brand-soft-foreground"
}

/**
 * The classes of an avatar's root, for another element that should look like
 * one. Pass the same `size`, `shape` and `variant` as the avatars beside it.
 */
export const avatarVariants = (
  options: {
    /** `xs`, `sm`, `md`, `lg` or `xl`. `md` when left out. */
    readonly size?: AvatarSize | undefined
    /** `circle`, `rounded` or `square`. `circle` when left out. */
    readonly shape?: AvatarShape | undefined
    /** `default` or `brand`. `default` when left out. */
    readonly variant?: AvatarVariant | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "relative inline-flex shrink-0 items-center justify-center align-middle font-medium leading-none select-none",
    sizes[options.size ?? "md"],
    shapes[options.shape ?? "circle"],
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * The `<span>` that holds the picture and the fallback. It doesn't clip, so
 * an `AvatarStatus` can sit over its corner; the picture and the fallback
 * take its corners instead.
 */
export const AvatarRoot = <Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: {
    /** `xs` 24px, `sm` 32px, `md` 40px, `lg` 48px or `xl` 64px. `md` when left out. */
    readonly size?: AvatarSize | undefined
    /** `circle`, `rounded` or `square`. `circle` when left out. */
    readonly shape?: AvatarShape | undefined
    /** `default`, muted grey, or `brand`, the soft brand colour. `default` when left out. */
    readonly variant?: AvatarVariant | undefined
    readonly class?: string | undefined
  } = {}
) => avatar.root(h.span.class(avatarVariants(options)))

/**
 * The picture, once it has loaded; `undefined` until then. Pass its source
 * as the kit `Avatar`'s `props.src`, not as an attribute here.
 */
export const AvatarImage = <Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: {
    /** The picture's text: the person's name, or `""` when their name is written beside it. */
    readonly alt: string
    readonly class?: string | undefined
  }
) => avatar.image(h.img.attr("alt", options.alt).class(cn("size-full rounded-[inherit] object-cover", options.class)))

/**
 * What shows while there's no picture, such as initials or an icon, with a
 * hairline edge. `undefined` while the picture shows, so chain with
 * `?.children(...)`.
 */
export const AvatarFallback = <Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: { readonly class?: string | undefined } = {}
) =>
  avatar.fallback(h.span.class(cn(
    "flex size-full items-center justify-center rounded-[inherit] border uppercase [&_svg]:size-1/2",
    options.class
  )))

/**
 * A "+3" that sits in a group as one more avatar. It shows the number, as
 * "+3" in a right-to-left page too, and reads out words, "3 more" unless
 * `label` or `labels.more` says otherwise.
 */
export const AvatarCount = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** How many more people there are. */
    readonly count: number
    /** What a screen reader hears in place of "+3", such as "3 more members". `labels.more` when left out. */
    readonly label?: string | undefined
    /** Your own wording, such as a translation. Only `more` is used here. */
    readonly labels?: Partial<AvatarLabels> | undefined
    /** The language for the number, a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    /** The size of the avatars beside it. `md` when left out. */
    readonly size?: AvatarSize | undefined
    /** The shape of the avatars beside it. `circle` when left out. */
    readonly shape?: AvatarShape | undefined
    /** The colours: `default` or `brand`. `default` when left out. */
    readonly variant?: AvatarVariant | undefined
    readonly class?: string | undefined
  }
) =>
  h.span.class(avatarVariants({ ...options, class: cn("border tabular-nums", options.class) })).children(
    // Left to right always, or a right-to-left page shows "3+".
    h.span.attrs({ "aria-hidden": "true", dir: "ltr" }).children(`+${new Intl.NumberFormat(options.locale).format(options.count)}`),
    h.span.class("sr-only").children(options.label ?? (options.labels?.more ?? avatarLabels.more)({ count: options.count }))
  )

// Each status has its own shape as well as its colour: a full disc, a half
// disc and an empty ring.
const statuses: Record<AvatarStatusValue, string> = {
  online: "border-success bg-success",
  away: "border-warning bg-[linear-gradient(90deg,var(--color-warning)_50%,var(--color-background)_50%)] rtl:bg-[linear-gradient(270deg,var(--color-warning)_50%,var(--color-background)_50%)]",
  offline: "border-muted-foreground bg-background"
}

/**
 * A dot over the avatar's bottom end corner. Online is a full green disc,
 * away a half-filled amber one and offline an empty grey ring, so the shape
 * tells them apart as well as the colour. It is an image named by its
 * status. Put it inside `AvatarRoot`, after the picture and the fallback.
 */
export const AvatarStatus = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `online`, `away` or `offline`. */
    readonly status: AvatarStatusValue
    /** What a screen reader hears, such as "Away since 10:00". The status's word from `labels` when left out. */
    readonly label?: string | undefined
    /** Your own wording for each status, such as a translation. Only `online`, `away` and `offline` are used here. */
    readonly labels?: Partial<AvatarLabels> | undefined
    readonly class?: string | undefined
  }
) =>
  h.span
    .class(cn(
      "absolute end-0 bottom-0 size-[28%] min-h-2 min-w-2 rounded-full border-2 ring-2 ring-background",
      statuses[options.status],
      options.class
    ))
    .attrs({ role: "img", "aria-label": options.label ?? { ...avatarLabels, ...options.labels }[options.status], "data-status": options.status })

/**
 * A row of avatars, each overlapping the one before by 10px, with a ring in
 * the background colour between them. With a `label` it is a named group, so
 * the faces are heard as one set.
 */
export const AvatarGroup = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the group, such as "Project members", and gives it `role="group"`. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const group = h.div.class(cn("flex items-center -space-x-2.5 [&>*]:ring-2 [&>*]:ring-background", options.class))
  return options.label === undefined ? group : group.attrs({ role: "group", "aria-label": options.label })
}
