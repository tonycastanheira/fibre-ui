// effectcn's styling of the Effect UI kit, one demo per component, on the
// components site. Each file covers a few groups; this gathers them.
import type { Html } from "effect/ui/html"
import type { Entry } from "../catalogue.ts"
import { dataEntries } from "./data.ts"
import { formEntries } from "./forms.ts"
import { overlayEntries } from "./overlays.ts"
import { pickerEntries } from "./pickers.ts"

export const effectcnEntries = <Msg>(h: Html.H<Msg>): ReadonlyArray<Entry<Msg>> => [
  ...formEntries(h),
  ...pickerEntries(h),
  ...overlayEntries(h),
  ...dataEntries(h)
]
