import { Info } from "lucide"
import { Alert, AlertActions, AlertClose, AlertDescription, AlertTitle, type AlertVariant } from "#ui/alert"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"
import { options, playground } from "../playground.ts"

const variants = ["default", "info", "success", "warning", "destructive"] as const satisfies ReadonlyArray<AlertVariant>

export default playground({
  name: "alert",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "info" },
    { kind: "toggle", name: "icon", label: "Icon", initial: true },
    { kind: "toggle", name: "actions", label: "Actions", initial: false },
    { kind: "toggle", name: "close", label: "Close button", initial: false },
    { kind: "text", name: "title", label: "Title", initial: "A new version is out" }
  ],
  render: (h, values) =>
    Alert(h, { variant: variants.find((each) => each === values.text("variant")) ?? "info", class: "max-w-md" }).children(
      values.on("icon")
        ? Icon(h, { icon: Info }) : "",
      AlertTitle(h).children(values.text("title")),
      AlertDescription(h).children("Version 4.2 adds swipe gestures and virtual grids."),
      values.on("actions")
        ? AlertActions(h).children(
          Button(h, { size: "sm" }).children("See what's new"),
          Button(h, { size: "sm", variant: "ghost" }).children("Later")
        )
        : "",
      values.on("close") ? AlertClose(h, { label: "Dismiss the release notice" }) : ""
    ),
  code: (values) => {
    const given = options({ variant: values.text("variant") }, { variant: "default" })
    const lines = [
      values.on("icon") ? "  Icon(h, { icon: Info })," : "",
      `  AlertTitle(h).children(${JSON.stringify(values.text("title"))}),`,
      `  AlertDescription(h).children("Version 4.2 adds swipe gestures and virtual grids."),`,
      values.on("actions")
        ? `  AlertActions(h).children(
    Button(h, { size: "sm", onPress: Msg.Opened() }).children("See what's new"),
    Button(h, { size: "sm", variant: "ghost", onPress: Msg.Dismissed() }).children("Later")
  ),`
        : "",
      values.on("close") ? `  AlertClose(h, { label: "Dismiss the release notice" }).on("click", Msg.Dismissed()),` : ""
    ].filter((line) => line !== "")
    const body = lines.join("\n").replace(/,$/, "")
    return `Alert(h${given === "" ? "" : `, ${given}`}).children(\n${body}\n)`
  }
})
