// Writes Fibre UI's registry: one JSON file per component in `public/r/`,
// the files the shadcn CLI reads, and `public/r/registry.json`, the index.
// Every `ui/*.ts` file is a component. What it needs comes from its imports:
// `#ui/<name>` is another component (`@fibre/<name>`), `#lib/cn` is
// `@fibre/utils`, and importing `fibre-ui` adds the npm package.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { items } from "./registry-items.mjs"

const ours = readdirSync("ui").filter((file) => file.endsWith(".ts")).map((file) => file.slice(0, -3)).sort()

const missing = ours.filter((name) => items[name] === undefined)
if (missing.length > 0) throw new Error(`Add a title and description to scripts/registry-items.mjs for: ${missing.join(", ")}`)

// pdf.js is pinned: its API and its worker must be the same version.
// Tiptap's packages move together: one version for all of them.
const packages = {
  "fibre-ui": "fibre-ui",
  lucide: "lucide",
  "pdfjs-dist": "pdfjs-dist@6.5.438",
  // The video player loads hls.js's light build, `hls.js/light`, from the one package.
  "hls.js/light": "hls.js@^1.7.5",
  // The core expects ProseMirror, `@tiptap/pm`, beside it.
  "@tiptap/core": ["@tiptap/core@^3.35.2", "@tiptap/pm@^3.35.2"],
  "@tiptap/starter-kit": "@tiptap/starter-kit@^3.35.2",
  "@tiptap/extensions": "@tiptap/extensions@^3.35.2"
}
// A package counts whether it's imported at the top or loaded later with `import()`.
const dependencies = (content) =>
  Object.entries(packages).flatMap(([name, spec]) =>
    content.includes(`from "${name}"`) || content.includes(`import("${name}")`) ? [spec].flat() : []
  )

const itemOf = (name) => {
  const content = readFileSync(`ui/${name}.ts`, "utf8")
  const imports = [...content.matchAll(/from "#(ui|lib)\/([a-z-]+)"/g)].map(([, folder, file]) =>
    folder === "lib" ? "@fibre/utils" : `@fibre/${file}`
  )
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title: items[name].title,
    description: items[name].description,
    // The agent blocks read `Run` from the package; icons come from Lucide.
    ...(dependencies(content).length === 0 ? {} : { dependencies: dependencies(content) }),
    registryDependencies: [...new Set(imports)].sort(),
    files: [{ path: `ui/${name}.ts`, type: "registry:ui", content }]
  }
}

// `cn`, which every component imports as `#lib/cn`.
const utils = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "utils",
  type: "registry:lib",
  title: "Utils",
  description: "`cn`, which joins class names and lets a later Tailwind class win over an earlier one.",
  dependencies: ["tailwind-merge"],
  files: [{ path: "lib/cn.ts", type: "registry:lib", content: readFileSync("lib/cn.ts", "utf8") }]
}

mkdirSync("public/r", { recursive: true })
const built = [utils, ...ours.map(itemOf)]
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
console.log(`registry: ${ours.length} components and utils in public/r/`)
