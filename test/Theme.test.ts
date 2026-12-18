import { Theme } from "fibre-ui"
import { describe, expect, it } from "vitest"

describe("Theme", () => {
  describe.each([Theme.effect, Theme.fibre])("$name", (theme) => {
    it("keeps 4.5:1 for text and 3:1 for the focus ring, status and chart colours, in light and dark", () => {
      expect(Theme.audit(theme).filter((check) => !check.passes)).toEqual([])
    })
  })

  it("measures contrast as WCAG does", () => {
    expect(Theme.contrast({ foreground: "#000", background: "#ffffff" })).toBeCloseTo(21)
    expect(Theme.contrast({ foreground: "#767676", background: "#fff" })).toBeCloseTo(4.54, 2)
    expect(Theme.contrast({ foreground: "oklch(0.5 0 0)", background: "#fff" })).toBeUndefined()
  })

  it("fails a theme whose text is too faint", () => {
    const faint = Theme.make({ name: "faint", from: Theme.fibre, light: { mutedForeground: "#b0b0b0" } })
    expect(Theme.audit(faint).filter((check) => !check.passes).map((check) => `${check.mode} ${check.foreground} on ${check.background}`))
      .toEqual(["light mutedForeground on background", "light mutedForeground on muted"])
  })

  it("checks the text on a card and on a popover against its own surface", () => {
    const faint = Theme.make({ name: "faint", from: Theme.fibre, dark: { cardForeground: "#2a3333", popoverForeground: "#2a3333" } })
    expect(Theme.audit(faint).filter((check) => !check.passes).map((check) => `${check.mode} ${check.foreground} on ${check.background}`))
      .toEqual(["dark cardForeground on card", "dark popoverForeground on popover"])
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
      for (const role of ["--background:", "--muted-foreground:", "--card-foreground:", "--popover-foreground:", "--brand-soft-foreground:", "--shadow-color:", "--agent-waiting-wash:", "--chart-1:", "--chart-5:"]) {
        expect(light).toContain(role)
        expect(dark).toContain(role)
      }
      expect(Object.keys(Theme.fibre.light).length).toBe(40)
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
