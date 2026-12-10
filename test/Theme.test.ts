import { Theme } from "fibre-ui"
import { describe, expect, it } from "vitest"

// WCAG relative luminance and contrast, for the starter themes' hex colours.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

const textPairs = [
  ["foreground", "background"],
  ["foreground", "card"],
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
] as const

describe("Theme", () => {
  describe.each([Theme.effect, Theme.fibre])("$name", (theme) => {
    it.each(["light", "dark"] as const)("keeps 4.5:1 for text in %s", (mode) => {
      const roles = theme[mode]
      const failing = textPairs
        .map(([text, fill]) => ({ pair: `${text} on ${fill}`, ratio: contrast(roles[text], roles[fill]) }))
        .filter(({ ratio }) => ratio < 4.5)
      expect(failing).toEqual([])
    })

    it.each(["light", "dark"] as const)("keeps 3:1 for the focus ring and status colours in %s", (mode) => {
      const roles = theme[mode]
      const failing = (["ring", "brand", "success", "warning", "destructive", "chart1", "chart2", "chart3", "chart4", "chart5"] as const)
        .map((role) => ({ role, ratio: contrast(roles[role], roles.background) }))
        .filter(({ ratio }) => ratio < 3)
      expect(failing).toEqual([])
    })
  })

  it("makes a theme from another, changing only what is given", () => {
    const acme = Theme.make({
      name: "acme",
      from: Theme.fibre,
      light: { brand: "#7c3aed" },
      shape: { radius: "4px" }
    })
    expect(acme.name).toBe("acme")
    expect(acme.light.brand).toBe("#7c3aed")
    expect(acme.light.background).toBe(Theme.fibre.light.background)
    expect(acme.dark).toEqual(Theme.fibre.dark)
    expect(acme.shape).toEqual({ ...Theme.fibre.shape, radius: "4px" })
  })

  it("keeps the custom tokens of the theme it starts from", () => {
    const base = Theme.make({ name: "base", from: Theme.fibre, custom: { "chart-6": { light: "#111", dark: "#eee" } } })
    const child = Theme.make({ name: "child", from: base, custom: { "chart-7": { light: "#222", dark: "#ddd" } } })
    expect(Object.keys(child.custom)).toEqual(["chart-6", "chart-7"])
  })

  it("refuses a theme name that can't be a data-theme value", () => {
    expect(() => Theme.make({ name: "Acme Brand", from: Theme.fibre })).toThrow()
  })

  it("refuses an empty colour", () => {
    expect(() => Theme.make({ name: "acme", from: Theme.fibre, light: { brand: "" } })).toThrow()
  })

  it("refuses a duration that isn't a CSS time", () => {
    expect(() => Theme.make({ name: "acme", from: Theme.fibre, shape: { durationFast: "fast" } })).toThrow()
    expect(Theme.make({ name: "acme", from: Theme.fibre, shape: { durationFast: "0.1s" } }).shape.durationFast).toBe("0.1s")
  })

  it("changes density with one value", () => {
    const compact = Theme.make({ name: "compact", from: Theme.fibre, shape: { spacing: Theme.density.compact } })
    expect(Theme.toCss({ theme: compact })).toContain("--spacing: 0.225rem;")
  })

  it("refuses a misspelt role, not dropping it", () => {
    // From JavaScript, or a theme read from JSON, nothing stops the typo.
    const light = { brnad: "#7c3aed" } as Partial<Theme.Roles>
    expect(() => Theme.make({ name: "acme", from: Theme.fibre, light })).toThrow()
  })

  it("refuses a custom token name that isn't a CSS variable name", () => {
    expect(() =>
      Theme.make({ name: "acme", from: Theme.fibre, custom: { "Chart 1": { light: "#111", dark: "#eee" } } })
    ).toThrow()
  })

  describe("toCss", () => {
    const acme = Theme.make({
      name: "acme",
      from: Theme.fibre,
      custom: { "chart-6": { light: "#111111", dark: "#eeeeee" } }
    })
    const css = Theme.toCss({ theme: acme })
    const [light = "", dark = ""] = css.split("\n\n")

    it("writes every role, in kebab case, in both blocks", () => {
      for (const role of ["--background:", "--muted-foreground:", "--brand-soft-foreground:", "--shadow-color:", "--agent-waiting-wash:", "--chart-1:", "--chart-5:"]) {
        expect(light).toContain(role)
        expect(dark).toContain(role)
      }
      expect(Object.keys(Theme.fibre.light).length).toBe(38)
    })

    it("selects the theme with data-theme, and dark mode with the dark class", () => {
      expect(light.startsWith(`[data-theme="acme"] {`)).toBe(true)
      expect(dark).toContain(`[data-theme="acme"].dark`)
      expect(light).not.toContain(":root")
    })

    it("writes the shape in the light block only", () => {
      expect(light).toContain(`--radius: ${acme.shape.radius};`)
      expect(light).toContain("--radius-sm: calc(var(--radius) - 2px);")
      expect(light).toContain(`--spacing: ${acme.shape.spacing};`)
      expect(light).toContain(`--duration-fast: ${acme.shape.durationFast};`)
      expect(light).toContain(`--duration-slow: ${acme.shape.durationSlow};`)
      expect(light).toContain(`--easing: ${acme.shape.easing};`)
      expect(dark).not.toContain("--radius")
      expect(dark).not.toContain("--spacing")
    })

    it("writes custom tokens with their light and dark values", () => {
      expect(light).toContain("--chart-6: #111111;")
      expect(dark).toContain("--chart-6: #eeeeee;")
    })

    it("applies to the root as well when it is the default theme", () => {
      const css = Theme.toCss({ theme: acme, isDefault: true })
      expect(css.startsWith(`:root,\n[data-theme="acme"] {`)).toBe(true)
      expect(css).toContain(":root.dark:not([data-theme])")
    })
  })
})
