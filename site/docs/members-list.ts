import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A team or workspace settings page where an admin changes people's roles and removes them.",
    "Showing who has been invited but hasn't joined yet, beside those who have.",
    "A short list of members, up to a few dozen, on one page."
  ],
  whenNotToUse: [
    { text: "Hundreds of members, with search, sorting and paging.", instead: "table" },
    { text: "Showing a team to visitors, with photos and titles.", instead: "team-grid" },
    { text: "One person's details.", instead: "user-card" }
  ],
  usage: `
import { MembersList } from "#ui/members-list"

// In the model: \`members: Schema.Array(Member)\`, where a member is
// \`{ id, name, email, role, image?, invited? }\`.
// In the messages: \`RoleChanged: { id: Schema.String, role: Schema.String }\`,
// \`MemberRemoved: { id: Schema.String }\`.
MembersList(h, {
  label: "Team members",
  you: model.userId,
  members: model.members,
  roles: [{ value: "owner", label: "Owner" }, { value: "member", label: "Member" }],
  onRole: (change) => Msg.RoleChanged(change),
  onRemove: (id) => Msg.MemberRemoved({ id })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through each person's role picker and Remove button, in order. Your own row has neither." },
    { keys: ["ArrowDown", "ArrowUp"], action: "On a role picker, the browser's own keys: they choose another role, or move through the open list. A change sends `onRole`." },
    { keys: ["Enter", "Space"], action: "On a Remove button, presses it." }
  ],
  accessibility: [
    "It is a list named by `label`, so a screen reader says \"Team members, list, 4 items\". Each item is one person.",
    "Each role picker is a native `select` named \"Role for\" and the person's name, and each Remove button \"Remove\" and the name, so both make sense when reached out of context, such as from a list of form controls.",
    "\"Invited\" and \"(you)\" are words in the row, not only a style.",
    "Pictures have empty `alt` and initials are hidden, as the name is read next to them.",
    "Removing a person takes their row, and the focused button, off the page. Move focus somewhere sensible after, such as the next row's Remove button or the list's heading, and confirm the removal with `alert-dialog` if it can't be undone.",
    "The list hides its bullets with `list-style: none`, so it also carries `role=\"list\"`: without it, Safari's VoiceOver doesn't announce it as a list.",
    "`label` is not shown. Put a visible heading above the list with the same words."
  ],
  motion: "Nothing moves of its own. The role pickers' borders and the Remove buttons' backgrounds change colour over 150ms, from `input`'s and `button`'s classes, with or without reduced motion.",
  responsive: "Each row wraps: on a narrow screen the role picker and Remove button move under the name. The role picker is 144px wide and 34px tall; the Remove button 28px tall.",
  aiNotes: [
    "`label`, `members`, `roles`, `onRole` and `onRemove` are all required. Each member's `role` must be one of the `roles`' values, or the picker shows the first role.",
    "Pass `you` with the signed-in person's `id`, so they can't demote or remove themselves here.",
    "`onRemove` fires at once. Ask before removing, and don't remove the last owner; the component doesn't check either.",
    "It doesn't check permissions, and every row but `you`'s always has a picker and Remove. For people who may not change roles, show the members another way, such as with `description-list`. Check permissions on the server too.",
    "Use `labels` to translate it, with only the words you change; `membersListLabels` holds the English ones. `removeMember` and `roleFor` are functions given `{ name }`, the person's name, so the name can go wherever the language puts it."
  ],
  related: ["team-grid", "user-card", "table", "alert-dialog", "settings-section"]
} satisfies Doc
