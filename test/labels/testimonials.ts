import { Testimonials } from "../../ui/testimonials.ts"
import type { LabelFixture } from "./fixture.ts"

// Every word it shows is the caller's.
export default {
  component: "testimonials",
  english: {},
  view: (h) =>
    Testimonials(h, {
      label: "Opiniões",
      items: [{ quote: "Aprendi muito.", name: "Rui Costa", role: "Enfermeiro", image: "/a.png" }]
    })
} satisfies LabelFixture
