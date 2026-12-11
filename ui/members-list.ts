import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { inputVariants } from "#ui/input"
import { cn } from "#lib/cn"

/** One member of a team, or someone invited who hasn't joined yet. */
export interface Member {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly role: string
  readonly image?: string | undefined
  readonly invited?: boolean | undefined
}

/**
 * A team's members with their roles: a list, each row a person with a
 * native role picker and a remove button, both named for the person ("Role
 * for Ada Lee", "Remove Ada Lee"), so they make sense out of context. People
 * invited but not yet joined say "Invited". The signed-in person (`you`)
 * can't change their own role or remove themselves here.
 */
export const MembersList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "Team members". Not shown. */
    readonly label: string
    /** The people, in the order shown. Each `id` must be unique. */
    readonly members: ReadonlyArray<Member>
    /** The roles each person can have, in the picker's order. A member's `role` is one of the `value`s. */
    readonly roles: ReadonlyArray<{ readonly value: string; readonly label: string }>
    /** Sent when a role is picked, with the member's `id` and the new role's `value`. */
    readonly onRole: (change: { readonly id: string; readonly role: string }) => Msg
    /** Sent with the member's `id` when Remove is pressed, at once: ask first in the app if it should. */
    readonly onRemove: (id: string) => Msg
    /** The signed-in person's `id`. Their row shows "(you)" and their role as text, with no picker or Remove. */
    readonly you?: string | undefined
    /**
     * Words to replace "Invited", "(you)", "Remove" and "Role for", such as for
     * another language. `remove` and `role` come before the person's name in
     * the buttons' and pickers' names: "Remove Ada Lee", "Role for Ada Lee".
     */
    readonly labels?: { readonly invited?: string; readonly you?: string; readonly remove?: string; readonly role?: string } | undefined
    readonly class?: string | undefined
  }
) => {
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.ul.attr("role", "list").class(cn("m-0 grid list-none divide-y rounded-xl border bg-card p-0 text-[13px]", options.class)).attr("aria-label", options.label).children(
    ...options.members.map((member) => {
      const self = member.id === options.you
      const roleLabel = options.roles.find((role) => role.value === member.role)?.label ?? member.role
      return h.li.key(member.id).class("flex flex-wrap items-center gap-3 px-4 py-3").children(
        member.image === undefined
          ? h.span.class("grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium").attr("aria-hidden", "true").children(initials(member.name))
          : h.img.class("size-9 shrink-0 rounded-full object-cover").attrs({ src: member.image, alt: "" }),
        h.span.class("grid min-w-0 flex-1").children(
          h.span.class("flex flex-wrap items-center gap-2 font-medium").children(
            member.name,
            self ? h.span.class("text-muted-foreground font-normal").children(options.labels?.you ?? "(you)") : "",
            member.invited === true
              ? h.span.class("rounded-full border px-1.5 py-px text-[11px] font-normal text-muted-foreground").children(options.labels?.invited ?? "Invited")
              : ""
          ),
          h.span.class("truncate text-muted-foreground").children(member.email)
        ),
        self
          ? h.span.class("px-2 text-muted-foreground").children(roleLabel)
          : h.select
            .class(inputVariants({ class: "w-36" }))
            .attrs({ "aria-label": `${options.labels?.role ?? "Role for"} ${member.name}`, name: `role-${member.id}` })
            .on("change", ({ value }) => options.onRole({ id: member.id, role: value }))
            .children(
              ...options.roles.map((role) =>
                h.option.attrs({ value: role.value }).prop("selected", role.value === member.role).children(role.label)
              )
            ),
        self
          ? ""
          : h.button.class(buttonVariants({ variant: "ghost", size: "sm" })).attrs({ type: "button", "aria-label": `${options.labels?.remove ?? "Remove"} ${member.name}` })
            .on("click", () => options.onRemove(member.id))
            .children(options.labels?.remove ?? "Remove")
      )
    })
  )
}
