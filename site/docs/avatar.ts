import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing who someone is next to their name, in a comment, a list of members or a page header.",
    "Showing a person who has no picture, with their initials or an icon in its place.",
    "A row of overlapping faces for the people on a project, with a count for the rest."
  ],
  whenNotToUse: [
    { text: "A person's name, role and actions together in one block.", instead: "user-card" },
    { text: "A status on its own, with no person.", instead: "status-dot" },
    { text: "A product or company logo. Use a plain image with its own `alt`." },
    { text: "A full list of members you can manage.", instead: "members-list" }
  ],
  usage: `
import { Avatar } from "effect/ui/kit"
import { AvatarFallback, AvatarImage, AvatarRoot, AvatarStatus } from "#ui/avatar"

// \`person\` is \`{ name: string, initials: string, src?: string }\`.
Avatar(h, {
  key: \`avatar-\${person.id}\`,
  props: person.src === undefined ? {} : { src: person.src },
  view: (avatar) =>
    AvatarRoot(h, avatar, { size: "lg" }).children(
      AvatarImage(h, avatar, { alt: person.name }),
      AvatarFallback(h, avatar)?.children(
        h.span.attr("aria-hidden", "true").children(person.initials),
        h.span.class("sr-only").children(person.name)
      ),
      AvatarStatus(h, { status: "online" })
    )
})`,
  keyboard: [],
  accessibility: [
    "It isn't interactive and takes no keyboard input. If it should do something, put it inside a link or a button that has its own name.",
    "The picture's `alt` is required and is what a screen reader hears. Use the person's name, or `\"\"` when the name is already written beside it.",
    "The fallback is plain text, so initials are read out letter by letter. Hide them with `aria-hidden` and add the name in an `sr-only` span, as in the example, unless the name is written beside it.",
    "`AvatarStatus` is an image named by its status, such as \"online\", or by its `label`. On screen each status has its own shape as well as its colour: online is a full disc, away a half-filled one and offline an empty ring.",
    "`AvatarCount` shows \"+3\", hidden from screen readers, and reads out \"3 more\" from visually hidden text, or its `label`, such as \"3 more members\".",
    "Give `AvatarGroup` a `label`, such as \"Project members\": it becomes a `group` with that name, so the faces are heard as one set.",
    "The fallback has a border, and the brand variant a tinted background, so an avatar without a picture still has a visible edge."
  ],
  motion: "Nothing moves. The picture replaces the fallback at once when it loads.",
  responsive: "It has a fixed size from `size`: 24px at `xs`, 32px at `sm`, 40px by default, 48px at `lg` and 64px at `xl`. It never shrinks in a flex row. In `AvatarGroup` each avatar overlaps the one before by 10px.",
  aiNotes: [
    "Pass `labels` to `AvatarCount` and `AvatarStatus` to translate what they say, starting from `avatarLabels`; `more` is a function given `{ count }`. `AvatarCount` also takes `locale` for the number.",
    "Wrap the parts in the kit's `Avatar` and pass the picture as `props.src` there, not as an attribute on `AvatarImage`.",
    "`AvatarImage` needs `alt`. `AvatarFallback` returns `undefined` while the picture is shown: chain with `?.children(...)`.",
    "Without a `src`, the fallback shows at once. Set `fallbackDelay` in `props` to stop it flashing before a fast picture loads.",
    "Put `AvatarStatus` inside `AvatarRoot`, after the image and the fallback, so it sits on the corner.",
    "Use `avatarVariants` to make another element look like an avatar. Pass the same `size`, `shape` and `variant` to every avatar in a group, `AvatarCount` included.",
    "Pass `label` to `AvatarGroup`, rather than chaining `role` and `aria-label`."
  ],
  related: ["user-card", "members-list", "status-dot", "team-grid"]
} satisfies Doc
