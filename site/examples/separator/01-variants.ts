import type { Html } from "effect/ui/html"
import { Separator } from "#ui/separator"

export const meta = { title: "Strong, brand and dashed", about: "`strong` closes a section, `brand` marks the start of one, `dashed` sets off something provisional such as a draft total." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-sm gap-3 text-[13px]").children(
    h.p.class("m-0 font-medium").children("Invoice INV-0042"),
    Separator(h, { variant: "brand" }),
    h.p.class("m-0 flex justify-between").children(h.span.children("Consulting, 6 hours"), h.span.children("£540.00")),
    h.p.class("m-0 flex justify-between").children(h.span.children("Travel"), h.span.children("£38.20")),
    Separator(h, { variant: "dashed" }),
    h.p.class("m-0 flex justify-between text-muted-foreground").children(h.span.children("Estimated VAT"), h.span.children("£115.64")),
    Separator(h, { variant: "strong" }),
    h.p.class("m-0 flex justify-between font-medium").children(h.span.children("Total"), h.span.children("£693.84"))
  )
