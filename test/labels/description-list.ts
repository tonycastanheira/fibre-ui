import { DescriptionList } from "../../ui/description-list.ts"
import type { LabelFixture } from "./fixture.ts"

/** No text of its own: every term and its details are the caller's. */
export default {
  component: "description-list",
  english: {},
  view: (h) => DescriptionList(h, { items: [{ term: "Nome", details: "Ana" }, { term: "Turno", details: "Noite" }] })
} satisfies LabelFixture
