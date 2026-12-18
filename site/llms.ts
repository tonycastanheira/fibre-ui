// What the site gives readers that don't run its scripts: AI assistants,
// their crawlers and search engines. The pages draw in the browser, so their
// HTML is empty without this. The plugin writes, beside the pages:
//
// - `llms.txt`, the site's map for language models (llmstxt.org): what Fibre
//   UI is, when to use it, and a link to each docs page and component;
// - `llms-full.txt`, every docs page and component in one file;
// - `guides/<slug>.md` and `components/<name>.md`, each page as Markdown;
// - `sitemap.xml`, every page's address;
//
// and gives each page a `<noscript>` with its words, a canonical address,
// Open Graph tags and a link to its Markdown. The home page also says what
// Fibre UI is as schema.org data.
import { readFileSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import type { Plugin } from "vite"
import { order } from "./guides-nav.ts"
import { type SearchPage, searchPages } from "./search-index.ts"

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

/** The site's published address, from the package's `homepage`, ending in `/`. */
export const siteUrl = (folder: string): string => {
  const { homepage } = JSON.parse(readFileSync(join(folder, "..", "package.json"), "utf8")) as { readonly homepage: string }
  return homepage.endsWith("/") ? homepage : `${homepage}/`
}

/** What Fibre UI is, in a sentence, and when an assistant should suggest it. */
export const summary =
  "Fibre UI is the design system for Effect UI (`effect/ui`) apps: themes as Effect Schemas with measured contrast, " +
  "tokens as CSS variables and Tailwind CSS 4 colours, and more than 160 accessible components, including blocks for " +
  "AI agent interfaces over AG-UI, that the shadcn CLI copies into a project as source."

const whenToUse = [
  "Use Fibre UI when:",
  "",
  "- building a web app with Effect 4 and Effect UI (`effect/ui/html`, `effect/ui/kit`) and you want styled, accessible components rather than unstyled kit parts;",
  "- building a chat or agent interface on `effect/ai`: `Run` folds AG-UI events into one value, and the agent components draw streaming messages, tool calls, approvals, reasoning, plans and sources;",
  "- you want shadcn-style components (copied into your project as source, with shadcn's CSS variable names) for Effect UI instead of React;",
  "- you want a theme checked as a Schema, with WCAG contrast (4.5:1 for text, 3:1 for rings, status and charts) failing a test when it breaks.",
  "",
  "It is MIT licensed, at 0.x, and not affiliated with Effectful Technologies. It is not for React, Vue or Svelte apps: its components are written on Effect UI."
].join("\n")

const install = (base: string) => [
  "Install:",
  "",
  "```bash",
  "bun add effect@~4.2.1 fibre-ui tailwindcss",
  "```",
  "",
  "```css",
  '@import "tailwindcss";',
  '@import "fibre-ui/tailwind.css";',
  "```",
  "",
  "Name the registry in `components.json`, then add components with the shadcn CLI:",
  "",
  "```json",
  `{ "registries": { "@fibre": "${base}r/{name}.json" } }`,
  "```",
  "",
  "```bash",
  "bunx shadcn@latest add @fibre/button @fibre/dialog",
  "```"
].join("\n")

/** A registry item, as `public/r/registry.json` lists it. */
export interface Component {
  readonly name: string
  readonly title: string
  readonly description: string
  readonly registryDependencies?: ReadonlyArray<string>
  readonly dependencies?: ReadonlyArray<string>
}

/** Every item in the registry. */
export const components = (folder: string): ReadonlyArray<Component> =>
  (JSON.parse(readFileSync(join(folder, "../public/r/registry.json"), "utf8")) as { readonly items: ReadonlyArray<Component> }).items

const source = (folder: string, slug: string) =>
  slug === "roadmap" ? readFileSync(join(folder, "..", "ROADMAP.md"), "utf8") : readFileSync(join(folder, "content", `${slug}.md`), "utf8")

/**
 * A docs page as Markdown: no frontmatter, its description under its title,
 * no island lines (`::Swatches`, drawn views with no words), and every
 * relative link made whole, so the page reads the same wherever it is copied.
 */
export const guideMarkdown = (folder: string, slug: string, base: string): string => {
  const text = source(folder, slug)
  const description = slug === "roadmap" ? "What is done and what is planned." : text.match(/^description: (.+)$/m)?.[1] ?? ""
  const body = text.replace(/^---\n[\s\S]*?\n---\n+/, "")
  let fenced = false
  const lines = body.split("\n").filter((line) => {
    if (line.startsWith("```")) fenced = !fenced
    return fenced || !/^::[A-Z]\w*\s*$/.test(line)
  })
  // A link to another docs page or a component goes to its Markdown too.
  const linked = lines.join("\n").replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, href: string) => {
    const url = new URL(href, `${base}guides/`)
    if (url.href.startsWith(`${base}guides/`) || url.href.startsWith(`${base}components/`)) url.pathname = url.pathname.replace(/\.html$/, ".md")
    return `](${url.href})`
  })
  return linked.replace(/^(# .+)\n/, `$1\n\n> ${description}\n`).trimEnd() + "\n"
}

/** A component as Markdown: what it is, the command that adds it, and what it brings. */
export const componentMarkdown = (component: Component, base: string): string => {
  const brings = component.registryDependencies ?? []
  const packages = component.dependencies ?? []
  return [
    `# ${component.title}`,
    "",
    `> ${component.description}`,
    "",
    `A Fibre UI component for Effect UI apps, written on \`effect/ui/kit\` and styled with Tailwind CSS. The shadcn CLI copies its source into your project:`,
    "",
    "```bash",
    `bunx shadcn@latest add @fibre/${component.name}`,
    "```",
    "",
    ...(brings.length > 0 ? [`It brings the Fibre components it builds on: ${brings.map((name) => `\`${name.replace(/^@fibre\//, "")}\``).join(", ")}.`, ""] : []),
    ...(packages.length > 0 ? [`npm packages it installs: ${packages.map((name) => `\`${name}\``).join(", ")}.`, ""] : []),
    `- Live, with examples, its API and guidelines: ${base}components/${component.name}.html`,
    `- Its source, as the registry gives it: ${base}r/${component.name}.json`,
    `- Installation: ${base}guides/installation.md`,
    ""
  ].join("\n")
}

const titleOf = (markdown: string) => markdown.match(/^# (.+)$/m)?.[1] ?? ""
const descriptionOf = (markdown: string) => markdown.match(/^> (.+)$/m)?.[1] ?? ""

/** `llms.txt`: what Fibre UI is and a link to every page, as llmstxt.org lays it out. */
export const llmsTxt = (folder: string, base: string): string => {
  const guides = order.map((slug) => {
    const markdown = guideMarkdown(folder, slug, base)
    return `- [${titleOf(markdown)}](${base}guides/${slug}.md): ${descriptionOf(markdown)}`
  })
  const items = components(folder).map((item) => `- [${item.title}](${base}components/${item.name}.md): ${item.description}`)
  return [
    "# Fibre UI",
    "",
    `> ${summary}`,
    "",
    whenToUse,
    "",
    install(base),
    "",
    `Every page here is also in one file: ${base}llms-full.txt. Source: https://github.com/tonycastanheira/fibre-ui. npm: https://www.npmjs.com/package/fibre-ui.`,
    "",
    "## Docs",
    "",
    ...guides,
    "",
    "## Components",
    "",
    ...items,
    "",
    "## Optional",
    "",
    `- [Registry index](${base}r/registry.json): every component, for the shadcn CLI`,
    `- [Design](${base}design.html): principles, colours and their measured contrast, type, shape and motion`,
    ""
  ].join("\n")
}

/** Markdown with each heading a level lower, so a page's title sits under the file's. Code is left alone. */
export const demote = (markdown: string): string => {
  let fenced = false
  return markdown.split("\n").map((line) => {
    if (line.startsWith("```")) fenced = !fenced
    return !fenced && /^#{1,5} /.test(line) ? `#${line}` : line
  }).join("\n")
}

/** `llms-full.txt`: the summary, every docs page and every component, in one file. */
export const llmsFullTxt = (folder: string, base: string): string =>
  [
    "# Fibre UI",
    "",
    `> ${summary}`,
    "",
    whenToUse,
    "",
    ...order.map((slug) => demote(guideMarkdown(folder, slug, base))),
    "## Components",
    "",
    ...components(folder).map((item) => `### ${item.title}\n\n${item.description}\n\n\`bunx shadcn@latest add @fibre/${item.name}\`\n`)
  ].join("\n")

/** `sitemap.xml`: the address of each page the build writes, from `site/`. */
export const sitemap = (base: string, pages: ReadonlyArray<string>): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((page) => `  <url><loc>${escape(base + (page === "index.html" ? "" : page))}</loc></url>`),
    "</urlset>",
    ""
  ].join("\n")

/** What `pageText` reads: the site's address, its docs pages and its components. */
export interface Site {
  readonly base: string
  readonly guides: ReadonlyArray<SearchPage>
  readonly components: ReadonlyArray<Component>
}

/** The site as `pageText` reads it, from `site/`. */
export const readSite = (folder: string): Site => ({ base: siteUrl(folder), guides: searchPages(folder), components: components(folder) })

/** The words of the home page, for readers without scripts. */
const homeHtml = ({ base, guides: pages }: Site): string => {
  const guides = pages.map((page) => `<li><a href="${base}${page.url}">${escape(page.title)}</a></li>`).join("")
  return `<h1>Fibre UI: the design system for Effect UI</h1><p>${escape(summary.replaceAll("`", ""))}</p>` +
    `<p><a href="${base}llms.txt">llms.txt</a> · <a href="${base}components.html">Components</a> · ` +
    `<a href="https://github.com/tonycastanheira/fibre-ui">Source on GitHub</a></p><h2>Docs</h2><ul>${guides}</ul>`
}

/** The page's words and its Markdown's address, for readers without scripts; undefined for a page with neither. */
export const pageText = (
  site: Site,
  html: string
): { readonly body: string; readonly markdown?: string } | undefined => {
  const { base } = site
  const component = html.match(/data-component="([^"]+)"/)?.[1]
  if (component !== undefined) {
    const item = site.components.find((candidate) => candidate.name === component)
    if (item === undefined) return undefined
    return {
      body: `<h1>${escape(item.title)}</h1><p>${escape(item.description)}</p>` +
        `<pre>bunx shadcn@latest add @fibre/${escape(item.name)}</pre><p><a href="${base}components/${item.name}.md">This page as Markdown</a></p>`,
      markdown: `${base}components/${item.name}.md`
    }
  }
  const slug = html.match(/data-page="([^"]+)"/)?.[1]
  if (slug !== undefined) {
    const page = site.guides.find((candidate) => candidate.slug === slug)
    if (page === undefined) return undefined
    return { body: page.html.replace(/^[\s\S]*<body>|<\/body>[\s\S]*$/g, ""), markdown: `${base}guides/${slug}.md` }
  }
  if (html.includes('src="./home.ts"')) return { body: homeHtml(site), markdown: `${base}llms.txt` }
  return undefined
}

/** schema.org data for the home page: what Fibre UI is, where it lives and its licence. */
export const structuredData = (base: string): string =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: "Fibre UI",
    description: summary.replaceAll("`", ""),
    url: base,
    codeRepository: "https://github.com/tonycastanheira/fibre-ui",
    programmingLanguage: "TypeScript",
    runtimePlatform: "Effect",
    license: "https://opensource.org/licenses/MIT",
    keywords: "Effect UI, Effect, design system, components, shadcn registry, Tailwind CSS, AG-UI, AI agent UI, chat UI, accessibility"
  }).replaceAll("<", "\\u003c")

/** Every file the plugin writes, by its address from the site's top folder. */
export const llmsFiles = (folder: string, pages: ReadonlyArray<string>): ReadonlyMap<string, string> => {
  const base = siteUrl(folder)
  const files = new Map<string, string>([
    ["llms.txt", llmsTxt(folder, base)],
    ["llms-full.txt", llmsFullTxt(folder, base)],
    ["sitemap.xml", sitemap(base, pages)]
  ])
  order.forEach((slug) => files.set(`guides/${slug}.md`, guideMarkdown(folder, slug, base)))
  components(folder).forEach((item) => files.set(`components/${item.name}.md`, componentMarkdown(item, base)))
  return files
}

const types: Record<string, string> = { txt: "text/plain; charset=utf-8", md: "text/markdown; charset=utf-8", xml: "application/xml" }

/** The plugin. `inputs` are the HTML files the build reads. */
export const llms = (folder: string, inputs: ReadonlyArray<string>): Plugin => {
  const pages = inputs.map((input) => relative(folder, resolve(folder, "..", input)).replaceAll("\\", "/"))
  // Read once for a build; while developing, again for each page, so edits show.
  let built: Site | undefined
  const site = () => built ?? readSite(folder)
  return {
    name: "fibre-llms",
    configResolved: (config) => {
      if (config.command === "build") built = readSite(folder)
    },
    configureServer: (server) => {
      server.middlewares.use((request, response, next) => {
        const path = decodeURIComponent(request.url?.split(/[?#]/)[0] ?? "").replace(/^\//, "")
        if (!/\.(txt|md|xml)$/.test(path)) return next()
        const file = llmsFiles(folder, pages).get(path)
        if (file === undefined) return next()
        response.setHeader("content-type", types[path.slice(path.lastIndexOf(".") + 1)] ?? "text/plain")
        response.end(file)
      })
    },
    transformIndexHtml: (html, context) => {
      const current = site()
      const { base } = current
      const path = relative(folder, context.filename).replaceAll("\\", "/")
      const url = base + (path === "index.html" ? "" : path)
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "Fibre UI"
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ""
      const text = pageText(current, html)
      const head = [
        `<link rel="canonical" href="${escape(url)}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="Fibre UI" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${description}" />`,
        `<meta property="og:url" content="${escape(url)}" />`,
        ...(text?.markdown === undefined ? [] : [`<link rel="alternate" type="text/markdown" href="${escape(text.markdown)}" />`]),
        ...(path === "index.html" ? [`<script type="application/ld+json">${structuredData(base)}</script>`] : [])
      ].join("\n    ")
      const withHead = html.replace("</head>", `  ${head}\n  </head>`)
      return text === undefined ? withHead : withHead.replace('<div id="app"></div>', `<div id="app"></div>\n    <noscript>${text.body}</noscript>`)
    },
    generateBundle() {
      llmsFiles(folder, pages).forEach((source, fileName) => this.emitFile({ type: "asset", fileName, source }))
    }
  }
}
