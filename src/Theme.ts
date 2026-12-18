/**
 * A theme as a Schema: the colours of each role in light and dark, the shape
 * (fonts and radius), and any tokens of your own.
 *
 * A design system built on Fibre UI starts here. Take a theme that is close,
 * change what differs with `make`, add the tokens only your product needs in
 * `custom`, and write it out with `toCss`. Every value is checked when the
 * theme is made, so a missing role or a misspelt token name fails at once,
 * not as a colour that quietly doesn't show.
 *
 * The roles use the same names as effectcn's CSS variables, so effectcn's
 * components take a Fibre UI theme as it is.
 *
 * @since 0.1.0
 */
import { Schema } from "effect"

/**
 * A CSS colour: any value CSS accepts, such as `#18181a`, `oklch(…)` or
 * `color-mix(…)`. Fibre UI doesn't parse it; it has to be there and trimmed.
 *
 * @since 0.1.0
 */
export const Color = Schema.String.check(Schema.isNonEmpty(), Schema.isTrimmed())

/**
 * A token's name: lower case, digits and hyphens, starting with a letter. It
 * becomes the CSS variable `--<name>`.
 *
 * @since 0.1.0
 */
export const TokenName = Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9-]*$/))

/**
 * The colour of each role. Each `…Foreground` is the text drawn on its role.
 *
 * - `brand`: what is selected or filled in, such as a ticked box or a meter
 * - `brandSoft`: a lighter brand fill that carries dark text
 * - `brandWash`: a faint brand tint behind content
 * - `shadowColor`: what shadows are mixed from
 * - `agentWorking`, `agentWaiting`, `agentDone`, `agentFailed`: an agent's
 *   run, a tool call or a step that is under way, paused for you (an
 *   approval, an AG-UI interrupt), finished, or failed. Each has a `…Wash`, a
 *   tint to put behind it. Readable as text on the background and on its wash
 *
 * Status is never shown by colour alone: pair it with an icon or a word.
 *
 * @since 0.1.0
 */
export const Roles = Schema.Struct({
  background: Color,
  foreground: Color,
  card: Color,
  cardForeground: Color,
  popover: Color,
  popoverForeground: Color,
  muted: Color,
  mutedForeground: Color,
  accent: Color,
  accentForeground: Color,
  border: Color,
  input: Color,
  ring: Color,
  primary: Color,
  primaryForeground: Color,
  secondary: Color,
  secondaryForeground: Color,
  brand: Color,
  brandForeground: Color,
  brandSoft: Color,
  brandSoftForeground: Color,
  brandWash: Color,
  destructive: Color,
  destructiveForeground: Color,
  success: Color,
  warning: Color,
  shadowColor: Color,
  agentWorking: Color,
  agentWorkingWash: Color,
  agentWaiting: Color,
  agentWaitingWash: Color,
  agentDone: Color,
  agentDoneWash: Color,
  agentFailed: Color,
  agentFailedWash: Color,
  // Series colours for charts, in order. Each keeps 3:1 against the background.
  chart1: Color,
  chart2: Color,
  chart3: Color,
  chart4: Color,
  chart5: Color
})

/**
 * @since 0.1.0
 */
export type Roles = typeof Roles.Type

/**
 * A CSS time, such as `150ms` or `0.2s`.
 *
 * @since 0.1.0
 */
export const Duration = Schema.String.check(Schema.isPattern(/^\d+(\.\d+)?m?s$/))

/**
 * What doesn't change between light and dark:
 *
 * - `fontSans`, `fontMono`: the font stacks
 * - `radius`: the radius the other radii are worked out from
 * - `spacing`: density. Tailwind works every padding, gap and height out from
 *   it (`h-8` is 8 times it), so one value makes the whole interface tighter
 *   or roomier. `density` has three to start from
 * - `durationFast`: hovers, presses and colour changes; also what a Tailwind
 *   transition uses when it names no duration
 * - `durationSlow`: things that open, close and move
 * - `easing`: the curve both use
 *
 * @since 0.1.0
 */
export const Shape = Schema.Struct({
  fontSans: Schema.String.check(Schema.isNonEmpty()),
  fontMono: Schema.String.check(Schema.isNonEmpty()),
  radius: Schema.String.check(Schema.isNonEmpty()),
  spacing: Schema.String.check(Schema.isNonEmpty()),
  durationFast: Duration,
  durationSlow: Duration,
  easing: Schema.String.check(Schema.isNonEmpty())
})

/**
 * @since 0.1.0
 */
export type Shape = typeof Shape.Type

/**
 * A whole theme. `name` is what `data-theme` on the page selects.
 *
 * @since 0.1.0
 */
export const Theme = Schema.Struct({
  name: TokenName,
  light: Roles,
  dark: Roles,
  shape: Shape,
  custom: Schema.Record(TokenName, Schema.Struct({ light: Color, dark: Color }))
})

/**
 * @since 0.1.0
 */
export type Theme = typeof Theme.Type

// An unknown key is an error, not dropped: a misspelt role or a custom token
// name that is not a CSS variable name fails the theme.
const decode = Schema.decodeUnknownSync(Theme, { onExcessProperty: "error" })

/**
 * Makes a theme from another one, changing only what you give. Throws if the
 * result isn't a valid theme, the way a Schema's `make` does: a theme is
 * written once, when the app starts or the CSS is built.
 *
 * @example
 * ```ts
 * import { Theme } from "fibre-ui"
 *
 * const acme = Theme.make({
 *   name: "acme",
 *   from: Theme.fibre,
 *   light: { brand: "#7c3aed", ring: "#7c3aed" },
 *   dark: { brand: "#a78bfa", ring: "#a78bfa" },
 *   custom: { "highlight": { light: "#7c3aed", dark: "#a78bfa" } }
 * })
 * ```
 *
 * @since 0.1.0
 */
export const make = (options: {
  readonly name: string
  readonly from: Theme
  readonly light?: Partial<Roles>
  readonly dark?: Partial<Roles>
  readonly shape?: Partial<Shape>
  readonly custom?: Record<string, { readonly light: string; readonly dark: string }>
}): Theme =>
  decode({
    name: options.name,
    light: { ...options.from.light, ...options.light },
    dark: { ...options.from.dark, ...options.dark },
    shape: { ...options.from.shape, ...options.shape },
    custom: { ...options.from.custom, ...options.custom }
  })

// `agentDoneWash` becomes `agent-done-wash`, and `chart1` becomes `chart-1`, as shadcn names it.
const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/(?<=[a-z])(\d)/g, "-$1")

const block = (selectors: ReadonlyArray<string>, lines: ReadonlyArray<string>) =>
  `${selectors.join(",\n")} {\n${lines.map((line) => `  ${line}`).join("\n")}\n}`

const colours = ({ roles, custom }: { roles: Roles; custom: ReadonlyArray<readonly [string, string]> }) => [
  ...Object.entries(roles).map(([role, value]) => `--${kebab(role)}: ${value};`),
  ...custom.map(([name, value]) => `--${name}: ${value};`)
]

/**
 * Writes a theme as CSS. The page picks it with `data-theme="<name>"` on the
 * root element and turns on dark mode with the `dark` class, as effectcn does.
 * With `isDefault`, the theme also applies when no `data-theme` is set.
 *
 * @since 0.1.0
 */
export const toCss = ({ theme, isDefault = false }: { theme: Theme; isDefault?: boolean }): string => {
  const at = `[data-theme="${theme.name}"]`
  const custom = Object.entries(theme.custom)
  const light = block(isDefault ? [":root", at] : [at], [
    "color-scheme: light;",
    `--font-sans: ${theme.shape.fontSans};`,
    `--font-mono: ${theme.shape.fontMono};`,
    `--radius: ${theme.shape.radius};`,
    `--spacing: ${theme.shape.spacing};`,
    `--duration-fast: ${theme.shape.durationFast};`,
    `--duration-slow: ${theme.shape.durationSlow};`,
    `--easing: ${theme.shape.easing};`,
    "--radius-xs: calc(var(--radius) - 4px);",
    "--radius-sm: calc(var(--radius) - 2px);",
    "--radius-lg: calc(var(--radius) + 4px);",
    "--shadow-sm: 0 1px 2px color-mix(in oklab, var(--shadow-color) 6%, transparent);",
    "--shadow-float: 0 1px 2px color-mix(in oklab, var(--shadow-color) 6%, transparent), 0 10px 32px -8px color-mix(in oklab, var(--shadow-color) 22%, transparent);",
    ...colours({ roles: theme.light, custom: custom.map(([name, value]) => [name, value.light]) })
  ])
  const dark = block(
    isDefault
      ? [`${at}.dark`, ":root.dark:not([data-theme])", `.dark ${at}:not(.dark, .light)`]
      : [`${at}.dark`, `.dark ${at}:not(.dark, .light)`],
    ["color-scheme: dark;", ...colours({ roles: theme.dark, custom: custom.map(([name, value]) => [name, value.dark]) })]
  )
  return `${light}\n\n${dark}\n`
}

/**
 * Names your custom tokens as Tailwind colours, so `highlight` gives
 * `bg-highlight`, `text-highlight` and the rest. The roles are named once, in
 * `fibre-ui/tailwind.css`; this covers only what your themes add. Give every
 * theme the page can pick: a token that one of them lacks is still named, and
 * shows as no colour under that theme.
 *
 * @since 0.1.0
 */
export const toTailwindCss = ({ themes }: { themes: ReadonlyArray<Theme> }): string => {
  const names = [...new Set(themes.flatMap((theme) => Object.keys(theme.custom)))]
  return names.length === 0 ? "" : block(["@theme inline"], names.map((name) => `--color-${name}: var(--${name});`)) + "\n"
}

const channels = (colour: string): readonly [number, number, number] | undefined => {
  const hex = colour.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1]
  if (hex === undefined) return undefined
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex
  return [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16) / 255) as unknown as readonly [number, number, number]
}

// WCAG 2's relative luminance.
const luminance = ([r, g, b]: readonly [number, number, number]) => {
  const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/**
 * The WCAG 2 contrast ratio of two hex colours, from 1 to 21, such as `4.5`
 * for the AA minimum for text. `undefined` if either isn't a hex colour
 * (`#rgb` or `#rrggbb`): check other CSS colours in a browser.
 *
 * @since 0.1.0
 */
export const contrast = ({ foreground, background }: { foreground: string; background: string }): number | undefined => {
  const a = channels(foreground)
  const b = channels(background)
  if (a === undefined || b === undefined) return undefined
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

/**
 * The pairs a theme has to keep readable, and the ratio each needs: text on
 * the fill it sits on (4.5:1, WCAG 1.4.3), and the focus ring, status and
 * chart colours on the background (3:1, WCAG 1.4.11).
 *
 * @since 0.1.0
 */
export const checks: ReadonlyArray<{ readonly foreground: keyof Roles; readonly background: keyof Roles; readonly needs: 3 | 4.5 }> = [
  ...([
    ["foreground", "background"],
    ["foreground", "card"],
    ["cardForeground", "card"],
    ["popoverForeground", "popover"],
    ["mutedForeground", "background"],
    ["mutedForeground", "muted"],
    ["accentForeground", "accent"],
    ["primaryForeground", "primary"],
    ["secondaryForeground", "secondary"],
    ["brandForeground", "brand"],
    ["brandSoftForeground", "brandSoft"],
    ["destructiveForeground", "destructive"],
    ...(["Working", "Waiting", "Done", "Failed"] as const).flatMap((state) => [
      [`agent${state}`, "background"] as const,
      [`agent${state}`, `agent${state}Wash`] as const,
      ["foreground", `agent${state}Wash`] as const
    ])
  ] as const).map(([foreground, background]) => ({ foreground, background, needs: 4.5 as const })),
  ...(["ring", "brand", "success", "warning", "destructive", "chart1", "chart2", "chart3", "chart4", "chart5"] as const)
    .map((foreground) => ({ foreground, background: "background" as const, needs: 3 as const })),
  // A field's border is its only outline: WCAG 1.4.11 asks 3:1 of it, on the
  // page, on a card and on a muted panel.
  ...(["background", "card", "muted"] as const).map((background) => ({ foreground: "input" as const, background, needs: 3 as const }))
]

/**
 * Measures every pair in `checks`, in light and dark: each pair's colours,
 * its ratio (`undefined` for a colour that isn't hex) and whether it passes.
 * Run it on a theme you make, in a test, so a colour change that breaks
 * contrast fails the build:
 *
 * @example
 * ```ts
 * expect(Theme.audit(acme).filter((check) => !check.passes)).toEqual([])
 * ```
 *
 * @since 0.1.0
 */
export const audit = (theme: Theme): ReadonlyArray<{
  readonly mode: "light" | "dark"
  readonly foreground: keyof Roles
  readonly background: keyof Roles
  readonly needs: 3 | 4.5
  readonly ratio: number | undefined
  readonly passes: boolean
}> =>
  (["light", "dark"] as const).flatMap((mode) =>
    checks.map((check) => {
      const ratio = contrast({ foreground: theme[mode][check.foreground], background: theme[mode][check.background] })
      return { mode, ...check, ratio, passes: ratio !== undefined && ratio >= check.needs }
    })
  )

/**
 * Three densities for `spacing`. Tailwind's own is `comfortable`. At
 * `compact`, keep controls at `h-7` or taller: anything smaller drops under
 * the 24 pixel target size WCAG 2.5.8 asks for.
 *
 * @since 0.1.0
 */
export const density = {
  compact: "0.225rem",
  comfortable: "0.25rem",
  spacious: "0.275rem"
} as const

const fonts = {
  fontSans: `"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`,
  fontMono: `"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace`
}

/**
 * Black on white, nothing else: the same colours as effectcn's default
 * theme, for a project that already uses it.
 *
 * @since 0.1.0
 */
export const effect: Theme = decode({
  name: "effect",
  shape: {
    ...fonts,
    radius: "8px",
    spacing: density.comfortable,
    durationFast: "150ms",
    durationSlow: "300ms",
    easing: "cubic-bezier(0.4, 0, 0.2, 1)"
  },
  custom: {},
  light: {
    background: "#ffffff",
    foreground: "#18181a",
    card: "#ffffff",
    cardForeground: "#18181a",
    popover: "#ffffff",
    popoverForeground: "#18181a",
    muted: "#f5f5f5",
    mutedForeground: "#6e6e73",
    accent: "#f0f0f0",
    accentForeground: "#18181a",
    border: "#e6e6e6",
    input: "#8c8c8f",
    ring: "#18181a",
    primary: "#18181a",
    primaryForeground: "#ffffff",
    secondary: "#f2f2f2",
    secondaryForeground: "#18181a",
    brand: "#18181a",
    brandForeground: "#ffffff",
    brandSoft: "#dedee2",
    brandSoftForeground: "#18181a",
    brandWash: "#f3f3f4",
    destructive: "#c62828",
    destructiveForeground: "#ffffff",
    success: "#15803d",
    warning: "#b45309",
    shadowColor: "#18181a",
    agentWorking: "#2457c5",
    agentWorkingWash: "#eef3fd",
    agentWaiting: "#a14a06",
    agentWaitingWash: "#fdf3e8",
    agentDone: "#15803d",
    agentDoneWash: "#ebf6ee",
    agentFailed: "#c62828",
    agentFailedWash: "#fcecec",
    chart1: "#2563eb",
    chart2: "#0d9488",
    chart3: "#c2410c",
    chart4: "#7c3aed",
    chart5: "#db2777"
  },
  dark: {
    background: "#0c0c0d",
    foreground: "#f4f4f5",
    card: "#121214",
    cardForeground: "#f4f4f5",
    popover: "#161618",
    popoverForeground: "#f4f4f5",
    muted: "#1b1b1e",
    mutedForeground: "#9a9aa2",
    accent: "#222226",
    accentForeground: "#f4f4f5",
    border: "#26262a",
    input: "#67676e",
    ring: "#f4f4f5",
    primary: "#f4f4f5",
    primaryForeground: "#18181a",
    secondary: "#1f1f23",
    secondaryForeground: "#f4f4f5",
    brand: "#f4f4f5",
    brandForeground: "#18181a",
    brandSoft: "#3a3a40",
    brandSoftForeground: "#f4f4f5",
    brandWash: "#1c1c1f",
    destructive: "#ef5350",
    destructiveForeground: "#18181a",
    success: "#4ade80",
    warning: "#fbbf24",
    shadowColor: "#000000",
    agentWorking: "#7aa7ff",
    agentWorkingWash: "#15203a",
    agentWaiting: "#fbbf24",
    agentWaitingWash: "#2a2010",
    agentDone: "#4ade80",
    agentDoneWash: "#12261a",
    agentFailed: "#f06b68",
    agentFailedWash: "#2e1617",
    chart1: "#60a5fa",
    chart2: "#2dd4bf",
    chart3: "#fb923c",
    chart4: "#a78bfa",
    chart5: "#f472b6"
  }
})

/**
 * Fibre UI's own theme: ink on a cool paper, with a deep teal brand.
 *
 * @since 0.1.0
 */
export const fibre: Theme = decode({
  name: "fibre",
  shape: {
    ...fonts,
    radius: "6px",
    spacing: density.comfortable,
    durationFast: "140ms",
    durationSlow: "260ms",
    easing: "cubic-bezier(0.2, 0, 0, 1)"
  },
  custom: {},
  light: {
    background: "#fbfcfc",
    foreground: "#141a1a",
    card: "#ffffff",
    cardForeground: "#141a1a",
    popover: "#ffffff",
    popoverForeground: "#141a1a",
    muted: "#f1f4f4",
    mutedForeground: "#5f6b6b",
    accent: "#e9eeee",
    accentForeground: "#141a1a",
    border: "#dfe5e5",
    input: "#838d8d",
    ring: "#0f766e",
    primary: "#141a1a",
    primaryForeground: "#ffffff",
    secondary: "#edf1f1",
    secondaryForeground: "#141a1a",
    brand: "#0f766e",
    brandForeground: "#ffffff",
    brandSoft: "#9fd8cf",
    brandSoftForeground: "#141a1a",
    brandWash: "#e8f5f3",
    destructive: "#b42318",
    destructiveForeground: "#ffffff",
    // Dark enough to read as text on their own 12% tints, such as a badge.
    success: "#166534",
    warning: "#92400e",
    shadowColor: "#141a1a",
    agentWorking: "#4338ca",
    agentWorkingWash: "#eef0fd",
    agentWaiting: "#975406",
    agentWaitingWash: "#fbf3e6",
    agentDone: "#15803d",
    agentDoneWash: "#eaf6ee",
    agentFailed: "#b42318",
    agentFailedWash: "#fcecea",
    chart1: "#0f766e",
    chart2: "#4f46e5",
    chart3: "#c2410c",
    chart4: "#a21caf",
    chart5: "#0369a1"
  },
  dark: {
    background: "#0b1010",
    foreground: "#e8eeee",
    card: "#111818",
    cardForeground: "#e8eeee",
    popover: "#151d1d",
    popoverForeground: "#e8eeee",
    muted: "#172020",
    mutedForeground: "#93a3a3",
    accent: "#1e2828",
    accentForeground: "#e8eeee",
    border: "#223030",
    input: "#5d6d6d",
    ring: "#5ccfc0",
    primary: "#e8eeee",
    primaryForeground: "#111818",
    secondary: "#1a2424",
    secondaryForeground: "#e8eeee",
    brand: "#5ccfc0",
    brandForeground: "#0b1010",
    brandSoft: "#5ccfc0",
    brandSoftForeground: "#0b1010",
    brandWash: "#132422",
    destructive: "#f47b6f",
    destructiveForeground: "#111818",
    success: "#6fd58f",
    warning: "#f0b54d",
    shadowColor: "#000000",
    agentWorking: "#a5b4fc",
    agentWorkingWash: "#1b1d36",
    agentWaiting: "#f0b54d",
    agentWaitingWash: "#2a2112",
    agentDone: "#6fd58f",
    agentDoneWash: "#13251a",
    agentFailed: "#f47b6f",
    agentFailedWash: "#2c1715",
    chart1: "#5ccfc0",
    chart2: "#a5b4fc",
    chart3: "#fb923c",
    chart4: "#e879f9",
    chart5: "#7dd3fc"
  }
})
