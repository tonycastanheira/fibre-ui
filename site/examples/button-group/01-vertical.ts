import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ButtonGroup } from "#ui/button-group"

export const meta = { title: "Vertical", about: "`orientation: \"vertical\"` stacks the buttons and joins them top to bottom, for a short column of related actions." }

export default <Msg>(h: Html.H<Msg>) =>
  ButtonGroup(h, { orientation: "vertical", label: "Move row" }).children(
    Button(h, { variant: "outline" }).children("Move to top"),
    Button(h, { variant: "outline" }).children("Move up"),
    Button(h, { variant: "outline" }).children("Move down"),
    Button(h, { variant: "outline" }).children("Move to bottom")
  )
