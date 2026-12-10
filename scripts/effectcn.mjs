// Installs effectcn's components into `ui/` and `lib/` with the shadcn CLI,
// the way a project using Fibre UI gets them. effectcn has no licence file, so
// its code is fetched from its registry, never committed here: `ui/.gitignore`
// lists every file this writes. The CLI also rewrites `site/app.css` and adds
// `src/styles`; both are put back.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"

const appCss = readFileSync("site/app.css", "utf8")
const ours = new Set(readdirSync("ui").filter((file) => file.endsWith(".ts")).filter((file) => !readFileSync("ui/.gitignore", "utf8").split("\n").includes(file)))
const registry = await fetch("https://www.effectcn.com/r/registry.json").then((response) => response.json())
const names = registry.items.map((item) => item.name)
const clash = names.filter((name) => ours.has(`${name}.ts`))
if (clash.length > 0) throw new Error(`Fibre UI components named like effectcn's: ${clash.join(", ")}`)

execFileSync("bunx", ["--bun", "shadcn@4.23.1", "add", ...names.map((name) => `@effectcn/${name}`), "--yes", "--overwrite"], {
  stdio: "inherit"
})
writeFileSync("site/app.css", appCss)
rmSync("src/styles", { recursive: true, force: true })

const installed = readdirSync("ui").filter((file) => file.endsWith(".ts") && !ours.has(file)).sort()
writeFileSync(
  "ui/.gitignore",
  "# effectcn's components, installed by `bun run effectcn`. Don't commit them.\n" + installed.join("\n") + "\n"
)
console.log(`effectcn: ${installed.length} files in ui/`)
