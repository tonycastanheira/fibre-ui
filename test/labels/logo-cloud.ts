import { LogoCloud } from "../../ui/logo-cloud.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "logo-cloud",
  english: {},
  view: (h) =>
    LogoCloud(h, {
      label: "Usado por equipas em",
      logos: [{ name: "Acme" }, { name: "Globex", logo: h.img.attrs({ src: "/g.svg", alt: "" }), href: "#" }]
    })
} satisfies LabelFixture
