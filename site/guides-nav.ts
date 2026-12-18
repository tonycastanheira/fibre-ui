// The docs' pages, in the order the sidebar lists them. A slug is the name of
// the page's Markdown file in `content/` and of the HTML file `guide-pages.ts`
// writes for it in `guides/`.

export interface Group {
  readonly title: string
  readonly pages: ReadonlyArray<string>
}

export const groups: ReadonlyArray<Group> = [
  { title: "Start here", pages: ["index", "installation", "first-app"] },
  { title: "Core concepts", pages: ["themes", "tailwind", "density-and-motion", "icons", "components"] },
  { title: "Guides", pages: ["agent-runs", "chat", "dashboards", "forms"] },
  { title: "Project", pages: ["accessibility", "coming-from-shadcn", "roadmap"] }
]

/** Every slug, in reading order: what "previous" and "next" walk. */
export const order: ReadonlyArray<string> = groups.flatMap((group) => group.pages)

/** The address of a docs page, from a page `root` folders below the site's top. */
export const guideHref = (options: { readonly root: string; readonly slug: string }): string =>
  `${options.root}guides/${options.slug}.html`
