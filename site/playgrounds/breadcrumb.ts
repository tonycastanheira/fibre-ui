import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "#ui/breadcrumb"
import { playground } from "../playground.ts"

const trail = ["Home", "Wards", "Cardiology", "Bed 12"]
const depths = ["2", "3", "4"] as const

export default playground({
  name: "breadcrumb",
  controls: [
    { kind: "choice", name: "depth", label: "Levels above", options: depths, initial: "3" },
    { kind: "toggle", name: "slash", label: "Slash separator", initial: false },
    { kind: "text", name: "page", label: "Current page", initial: "Observations" }
  ],
  render: (h, values) => {
    const levels = trail.slice(0, Number(values.text("depth")))
    const separator = () => values.on("slash") ? BreadcrumbSeparator(h, { mark: "/" }) : BreadcrumbSeparator(h)
    return Breadcrumb(h, { label: "Playground path" }).children(
      BreadcrumbList(h).children(
        ...levels.flatMap((level) => [BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#playground-breadcrumb" }).children(level)), separator()]),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children(values.text("page")))
      )
    )
  },
  code: (values) => {
    const levels = trail.slice(0, Number(values.text("depth")))
    const separator = values.on("slash") ? `BreadcrumbSeparator(h, { mark: "/" })` : "BreadcrumbSeparator(h)"
    const links = levels.map((level) =>
      `    BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "/${level === "Home" ? "" : level.toLowerCase().replace(/ /g, "-")}" }).children(${JSON.stringify(level)})),\n    ${separator},`
    )
    return `Breadcrumb(h).children(
  BreadcrumbList(h).children(
${links.join("\n")}
    BreadcrumbItem(h).children(BreadcrumbPage(h).children(${JSON.stringify(values.text("page"))}))
  )
)`
  }
})
