// The site's icons, by the names the pages use, drawn from Lucide with
// Fibre's `Icon` part, so they follow the theme's stroke like any app's.
// Each is decoration: the button or link around it carries the name.
import type { Html } from "effect/ui/html"
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code,
  Keyboard,
  Layers,
  MessageSquare,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Volume2
} from "lucide"
import { Icon as LucideIcon } from "#ui/icon"

const icons = {
  sun: Sun,
  moon: Moon,
  check: Check,
  arrowRight: ArrowRight,
  arrowDown: ArrowDown,
  arrowUpRight: ArrowUpRight,
  palette: Palette,
  sparkles: Sparkles,
  speaker: Volume2,
  code: Code,
  keyboard: Keyboard,
  layers: Layers,
  chat: MessageSquare,
  search: Search
} as const

export type IconName = keyof typeof icons

/** An icon, hidden from assistive technology. Size it with a class such as `size-4`. */
export const Icon = <Msg>(h: Html.H<Msg>, options: { readonly name: IconName; readonly class?: string }) =>
  LucideIcon(h, { icon: icons[options.name], class: options.class ?? "size-4" })
