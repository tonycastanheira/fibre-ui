import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A person at a glance: picture or initials, name, role, a status (such as a
 * `status-dot`), a few facts, and actions. An article headed by the name at
 * `headingLevel` (3 by default), so a list of cards is easy to move through
 * by heading.
 */
export const UserCard = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly role?: string | undefined
    readonly image?: string | undefined
    readonly status?: View.Input<Msg> | undefined
    readonly facts?: ReadonlyArray<{ readonly label: string; readonly value: View.Input<Msg> }> | undefined
    readonly actions?: View.Input<Msg> | undefined
    readonly headingLevel?: 2 | 3 | 4 | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  const initials = options.name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.article.class(cn("grid gap-4 rounded-xl border bg-card p-5 text-[13px]", options.class)).children(
    h.div.class("flex items-center gap-3").children(
      options.image === undefined
        ? h.span.class("grid size-12 shrink-0 place-items-center rounded-full bg-brand-wash text-sm font-semibold text-brand").attr("aria-hidden", "true")
          .children(initials)
        : h.img.class("size-12 shrink-0 rounded-full object-cover").attrs({ src: options.image, alt: "" }),
      h.div.class("grid min-w-0 gap-0.5").children(
        heading.class("m-0 truncate text-sm font-semibold").children(options.name),
        options.role === undefined ? "" : h.p.class("m-0 truncate text-muted-foreground").children(options.role),
        options.status ?? ""
      )
    ),
    options.facts === undefined || options.facts.length === 0
      ? ""
      : h.dl.class("m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5").children(
        ...options.facts.flatMap((fact) => [
          h.dt.class("text-muted-foreground").children(fact.label),
          h.dd.class("m-0 min-w-0 truncate").children(fact.value)
        ])
      ),
    options.actions === undefined ? "" : h.div.class("flex flex-wrap gap-2").children(options.actions)
  )
}
