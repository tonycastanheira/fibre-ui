// The views a docs page can place between its paragraphs, written
// `::Path`. The Vite plugin checks each use against these when the site is
// built, and `guide.ts` draws them.
import { Schema } from "effect"

export const islandDefinitions = {
  Features: Schema.Struct({}),
  Path: Schema.Struct({}),
  Swatches: Schema.Struct({})
}
