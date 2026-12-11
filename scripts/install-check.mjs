// Adds every Fibre UI component to a new, empty project the way a user would,
// with the shadcn CLI, then type checks that project. It catches a registry
// entry that misses a file or a dependency, an import that only resolves
// inside this repository, and a component that needs something effectcn no
// longer has.
//
// The registry is served from `public/r/` on a local port, and the `fibre-ui`
// package is this checkout, packed, so nothing has to be published first.
// effectcn's components still come from effectcn's own registry, so this
// needs the network.
import { execFileSync, spawn } from "node:child_process"
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const run = (command, args, options = {}) => execFileSync(command, args, { stdio: "inherit", ...options })

// The same, without blocking: the registry server below runs in this process,
// so a command that fetches from it must leave the event loop free.
const runAsync = (command, args, options = {}) =>
  new Promise((resolve, reject) =>
    spawn(command, args, { stdio: "inherit", ...options }).on("exit", (code) =>
      code === 0 ? resolve(undefined) : reject(new Error(`${command} ${args[0]} exited with ${code}`))
    )
  )
const repo = process.cwd()
const manifest = JSON.parse(readFileSync("package.json", "utf8"))

run("bun", ["run", "registry:build"])
run("bun", ["run", "build"])

const project = mkdtempSync(join(tmpdir(), "fibre-install-"))
console.log(`install-check: a new project in ${project}`)

// This checkout as the tarball npm would get.
run("bun", ["pm", "pack", "--destination", project, "--quiet"])
const tarball = readdirSync(project).find((file) => file.endsWith(".tgz"))

const server = Bun.serve({
  port: 0,
  fetch: (request) => {
    const path = new URL(request.url).pathname
    // Only the registry's own JSON files, by name.
    const match = /^\/r\/([a-z0-9-]+)\.json$/.exec(path)
    return match === null
      ? new Response("Not found", { status: 404 })
      : new Response(Bun.file(join(repo, "public", "r", `${match[1]}.json`)))
  }
})

try {
  writeFileSync(join(project, "package.json"), JSON.stringify({
    name: "fibre-install-check",
    private: true,
    type: "module",
    imports: { "#ui/*": "./ui/*.ts", "#lib/*": "./lib/*.ts" },
    dependencies: { "fibre-ui": `file:./${tarball}` }
  }, null, 2))
  writeFileSync(join(project, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      lib: ["ES2023", "DOM", "DOM.Iterable"],
      module: "ESNext",
      moduleResolution: "bundler",
      allowImportingTsExtensions: true,
      verbatimModuleSyntax: true,
      noEmit: true,
      strict: true,
      exactOptionalPropertyTypes: true,
      noUncheckedIndexedAccess: true,
      skipLibCheck: true
    },
    include: ["ui", "lib"]
  }, null, 2))
  writeFileSync(join(project, "app.css"), '@import "tailwindcss";\n')
  writeFileSync(join(project, "components.json"), JSON.stringify({
    style: "base-nova",
    tailwind: { css: "app.css", baseColor: "neutral" },
    aliases: { components: "#ui", ui: "#ui", lib: "#lib", utils: "#lib/cn" },
    registries: {
      "@effectcn": "https://www.effectcn.com/r/{name}.json",
      "@fibre": `http://localhost:${server.port}/r/{name}.json`
    }
  }, null, 2))
  mkdirSync(join(project, "ui"))

  const effect = manifest.devDependencies.effect
  const typescript = manifest.devDependencies.typescript
  run("bun", ["add", `effect@${effect}`, "tailwindcss", `typescript@${typescript}`], { cwd: project })

  const names = JSON.parse(readFileSync("public/r/registry.json", "utf8")).items.map((item) => item.name)
  await runAsync("bunx", ["--bun", "shadcn@4.24.1", "add", ...names.map((name) => `@fibre/${name}`), "--yes", "--overwrite"], { cwd: project })

  const missing = names.filter((name) => !readdirSync(join(project, "ui")).includes(`${name}.ts`))
  if (missing.length > 0) throw new Error(`Not installed: ${missing.join(", ")}`)

  run(join(project, "node_modules", ".bin", "tsc"), ["--noEmit", "-p", project], { cwd: project })
  console.log(`install-check: all ${names.length} components installed and type checked`)
  rmSync(project, { recursive: true, force: true })
} finally {
  server.stop(true)
}
