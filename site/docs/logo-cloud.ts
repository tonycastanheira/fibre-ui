import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A \"Used by teams at\" row of customers' logos on a marketing page.",
    "Partners or integrations shown at a glance, each linking to its page."
  ],
  whenNotToUse: [
    { text: "What customers say, with their words and names.", instead: "testimonials" },
    { text: "What the product does, feature by feature.", instead: "feature-grid" },
    { text: "Numbers that prove adoption, such as customer counts.", instead: "stats-band" }
  ],
  usage: `
import { LogoCloud } from "#ui/logo-cloud"

LogoCloud(h, {
  label: "Used by teams at",
  logos: [
    { name: "Harbour", logo: h.img.attrs({ src: "/logos/harbour.svg", alt: "" }) },
    { name: "North Mill", href: "https://example.com" },
    { name: "Blue Finch" }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the logos that have an `href`. Logos without one are not Tab stops." },
    { keys: ["Enter"], action: "Follows the focused logo's link." }
  ],
  accessibility: [
    "It's a `section` named by `label`, and `label` is also shown as the line above the logos. Inside is a list, so a screen reader says \"list, 5 items\".",
    "A logo with a picture is wrapped in `role=\"img\"` named by `name`, so the company is read once. A logo without a picture shows `name` as text.",
    "A logo with `href` is a link named by the company's name. Links have no underline; keyboard focus shows the theme's focus ring.",
    "Logos are in the muted text colour until hovered. A picture only takes that colour if it draws with `currentColor`, such as an inline SVG; an image file keeps its own colours."
  ],
  motion: "A logo's colour changes over the theme's fast duration on hover. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "Logos wrap onto as many centred rows as they need, 40px apart side by side and 24px between rows. Pictures are 28px tall. A linked logo is a target at least 24px tall (28px with a picture or a name), with 40px between logos.",
  aiNotes: [
    "`label` and `logos` are required, and each logo needs a `name`.",
    "Names must be unique: they key the list.",
    "Give pictures `alt=\"\"`, or `aria-hidden` on an SVG: the wrapper already names the logo.",
    "Draw SVG logos with `currentColor` so they take the muted and hover colours.",
    "Only add `href` when the link goes somewhere useful, such as a case study."
  ],
  related: ["testimonials", "hero", "feature-grid", "stats-band", "cta-band"]
} satisfies Doc
