import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One person: name, role, an optional photo, a line about them, and links such as a profile. */
export interface TeamMember {
  readonly name: string
  readonly role: string
  readonly image?: string | undefined
  readonly bio?: string | undefined
  readonly links?: ReadonlyArray<{ readonly label: string; readonly href: string }> | undefined
}

/** Every piece of text the team grid says to a screen reader. */
export type TeamGridLabels = {
  /** Names a person's link, so it makes sense out of context. `site` is the link's own label, such as "GitHub". */
  readonly link: (options: { readonly name: string; readonly site: string }) => string
}

/** The English defaults. */
export const teamGridLabels: TeamGridLabels = {
  link: ({ name, site }) => `${name} on ${site}`
}

/**
 * The people behind a product, as a grid: a list, each person headed by
 * their name at `headingLevel` (3 by default). Links say whose they are
 * ("Ada Lee on GitHub"), so a list of links still makes sense out of
 * context.
 */
export const TeamGrid = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "The team". Not shown. */
    readonly label: string
    /** The people, in order. */
    readonly people: ReadonlyArray<TeamMember>
    /** The heading level of each name, to fit the page's outline. 3 by default. */
    readonly headingLevel?: 2 | 3 | 4 | undefined
    /** Replaces the text it says to a screen reader, key by key, such as for another language. `teamGridLabels` when left out. */
    readonly labels?: Partial<TeamGridLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...teamGridLabels, ...options.labels }
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.ul.attr("role", "list").class(cn("m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4", options.class)).attr("aria-label", options.label).children(
    ...options.people.map((person) =>
      h.li.key(person.name).class("grid content-start gap-3 text-[13px]").children(
        person.image === undefined
          ? h.span.class("grid size-16 place-items-center rounded-full bg-brand-wash text-lg font-semibold text-brand").attr("aria-hidden", "true")
            .children(initials(person.name))
          : h.img.class("aspect-square w-full rounded-lg object-cover").attrs({ src: person.image, alt: "" }),
        h.div.class("grid gap-0.5").children(
          heading.class("m-0 text-sm font-semibold").children(person.name),
          h.p.class("m-0 text-muted-foreground").children(person.role)
        ),
        person.bio === undefined ? "" : h.p.class("m-0 text-pretty").children(person.bio),
        person.links === undefined || person.links.length === 0
          ? ""
          : h.div.class("flex flex-wrap gap-3").children(
            ...person.links.map((link) =>
              h.a.class("inline-flex min-h-6 items-center text-brand underline-offset-4 hover:underline").attrs({ href: link.href, "aria-label": labels.link({ name: person.name, site: link.label }) })
                .children(link.label)
            )
          )
      )
    )
  )
}
