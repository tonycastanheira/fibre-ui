// Writes Fibre UI's registry: one JSON file per component in `public/r/`,
// the files the shadcn CLI reads, and `public/r/registry.json`, the index.
// A component is a `ui/*.ts` file that `ui/.gitignore` doesn't list (those are
// effectcn's). What it needs comes from its imports: `#ui/<name>` is another
// Fibre UI component (`@fibre/<name>`) or one of effectcn's (`@effectcn/<name>`),
// and `#lib/cn` is effectcn's `base`. Importing `fibre-ui` adds the npm package.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { items } from "./registry-items.mjs"

const effectcn = new Set(readFileSync("ui/.gitignore", "utf8").split("\n").filter((line) => line.endsWith(".ts")))
const ours = readdirSync("ui").filter((file) => file.endsWith(".ts") && !effectcn.has(file)).map((file) => file.slice(0, -3)).sort()

const missing = ours.filter((name) => items[name] === undefined)
if (missing.length > 0) throw new Error(`Add a title and description to scripts/registry-items.mjs for: ${missing.join(", ")}`)

const itemOf = (name) => {
  const content = readFileSync(`ui/${name}.ts`, "utf8")
  const imports = [...content.matchAll(/from "#(ui|lib)\/([a-z-]+)"/g)].map(([, folder, file]) =>
    folder === "lib" ? "@effectcn/base" : ours.includes(file) ? `@fibre/${file}` : `@effectcn/${file}`
  )
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title: items[name].title,
    description: items[name].description,
    // The agent blocks read `Run` from the package.
    ...(content.includes('from "fibre-ui"') ? { dependencies: ["fibre-ui"] } : {}),
    registryDependencies: [...new Set(imports)].sort(),
    files: [{ path: `ui/${name}.ts`, type: "registry:ui", content }]
  }
}

mkdirSync("public/r", { recursive: true })
const built = ours.map(itemOf)
for (const item of built) writeFileSync(`public/r/${item.name}.json`, JSON.stringify(item, null, 2) + "\n")
writeFileSync(
  "public/r/registry.json",
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "fibre",
      homepage: "https://tonycastanheira.github.io/fibre-ui/",
      items: built.map(({ files, ...item }) => ({ ...item, files: files.map(({ content: _, ...file }) => file) }))
    },
    null,
    2
  ) + "\n"
)
console.log(`registry: ${built.length} components in public/r/`)
