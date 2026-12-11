import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Each part of a settings page, such as Profile, Notifications or Billing, with a heading and a sentence beside its fields.",
    "A part that saves on its own, with its own Save button in the footer.",
    "The part of a settings page that deletes things, with `danger`."
  ],
  whenNotToUse: [
    { text: "A group of related fields inside one form, with a legend.", instead: "fieldset" },
    { text: "A card of content that isn't settings.", instead: "card" },
    { text: "The title of the whole page.", instead: "page-header" }
  ],
  usage: `
import { buttonVariants } from "#ui/button"
import { SettingsSection } from "#ui/settings-section"

SettingsSection(h, {
  id: "profile",
  title: "Profile",
  description: "How others see you.",
  children: ProfileFields(h, model),
  footer: h.button.class(buttonVariants({})).attr("type", "submit").attr("form", "profile-form").children("Save")
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. The fields and the footer's buttons work as usual.",
    "It is a `section` named by its heading, so it is a region landmark: a screen reader lists it with the page's landmarks and says its title when entering it.",
    "The heading is at level 2 by default; use `headingLevel: 3` when the page's own title is level 2 or the sections sit under another heading.",
    "With `danger`, the border and the heading turn red. The colour adds a warning but can't carry it: make the `title` and the button say what will be deleted, such as \"Delete the workspace\".",
    "The section doesn't make a form. Wrap the fields and the Save button in a `form`, or tie the button to one with its `form` attribute, and label every field.",
    "If the footer says the changes are saved as you go, make sure they are, and announce any save that fails."
  ],
  motion: "Nothing moves.",
  responsive: "From 768px wide the heading and description sit in a column on the left, up to 16rem, with the fields on the right. Narrower, the heading sits above the fields. The footer's buttons wrap and stay at its end.",
  aiNotes: [
    "`id`, `title` and `children` are required. `id` must be unique on the page: the heading's id is `id` with `-title` added.",
    "Put each section's Save in its own `footer`, so it saves only its own fields.",
    "Use `danger` for one section at most, at the bottom of the page, and confirm what it does with `alert-dialog`.",
    "Don't nest sections inside one another."
  ],
  related: ["fieldset", "form", "field", "notification-settings", "alert-dialog", "page-header"]
} satisfies Doc
