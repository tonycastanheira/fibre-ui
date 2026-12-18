// How many components have a page, and what each is called, from the
// registry, so no page states a stale number or name. The helpers other
// components build on aren't counted.
import registry from "../public/r/registry.json"
import { helpers } from "./groups.ts"

export const componentCount: number = registry.items.filter((item) => !helpers.has(item.name)).length

const titles = new Map(registry.items.map((item) => [item.name, item.title]))

/**
 * A component's title in sentence case, such as "Stat card" for `stat-card`;
 * the name itself if the registry has none. Some registry titles are in
 * title case ("Stat Card"), so words after the first lose their capital,
 * unless they're all capitals, as in "JSON viewer".
 */
export const componentTitle = (name: string): string =>
  (titles.get(name) ?? name).split(" ").map((word, index) => index > 0 && /^[A-Z][a-z]+$/.test(word) ? word.toLowerCase() : word).join(" ")
