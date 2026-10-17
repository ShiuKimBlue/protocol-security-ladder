import { describe, expect, it } from "vitest"
import { DIAMONDS, GRADE_META, GRADE_ORDER, LAYOUT, PROTOCOLS, SITE_META } from "./protocols"

const STALE_CROSS_REF_PATTERN = /(前两个|前二个|前三个|上一个协议|下一个协议|第一个协议|第二个协议)/
const LEGACY_TYPO_PATTERN = /(protocal|拥堵控制|审校)/

describe("protocols data integrity", () => {
  it("uses unique IDs and strictly increasing offsets inside scroll bounds", () => {
    const ids = new Set<string>()
    let prevOffset = -Infinity

    for (const protocol of PROTOCOLS) {
      expect(ids.has(protocol.id)).toBe(false)
      ids.add(protocol.id)

      expect(protocol.offset).toBeGreaterThan(prevOffset)
      expect(protocol.offset).toBeGreaterThan(0)
      expect(protocol.offset).toBeLessThan(LAYOUT.closingOffset)
      prevOffset = protocol.offset
    }

    expect(LAYOUT.closingOffset).toBe(LAYOUT.sections - 1)
  })

  it("assigns valid grades, danger flags, scores, and HTTPS references", () => {
    const validGrades = new Set(GRADE_ORDER)

    for (const protocol of PROTOCOLS) {
      expect(validGrades.has(protocol.grade)).toBe(true)
      expect(GRADE_META[protocol.grade]).toBeDefined()
      expect(Boolean(protocol.isDanger)).toBe(protocol.grade === "D")
      expect(protocol.name.trim().length).toBeGreaterThan(0)
      expect(protocol.asciiName.trim().length).toBeGreaterThan(0)
      // ASCII fallback must stay compatible with Helvetiker 3D glyphs (no diaeresis).
      expect(/^[\x20-\x7E]+$/.test(protocol.asciiName)).toBe(true)
      expect(protocol.aspect).toBeGreaterThan(0.2)
      expect(protocol.aspect).toBeLessThan(4)
      expect(protocol.references.length).toBeGreaterThan(0)

      for (const value of Object.values(protocol.scores)) {
        expect(Number.isInteger(value)).toBe(true)
        expect(value).toBeGreaterThanOrEqual(1)
        expect(value).toBeLessThanOrEqual(5)
      }

      for (const ref of protocol.references) {
        expect(ref.url.startsWith("https://")).toBe(true)
        expect(ref.label.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it("contains no stale positional cross-references or legacy typos", () => {
    for (const protocol of PROTOCOLS) {
      const blob = `${protocol.name}\n${protocol.tagline}\n${protocol.summary}\n${protocol.caveats}`
      expect(blob).not.toMatch(STALE_CROSS_REF_PATTERN)
      expect(blob).not.toMatch(LEGACY_TYPO_PATTERN)
    }

    const metaBlob = [
      SITE_META.title,
      ...SITE_META.heroLines,
      ...SITE_META.heroTaglineLines,
      ...SITE_META.middleLines,
      SITE_META.closingStatement,
      ...SITE_META.footerCreditLines,
      SITE_META.threatModel,
      SITE_META.disclaimer
    ].join("\n")

    expect(metaBlob).not.toMatch(LEGACY_TYPO_PATTERN)
    expect(SITE_META.footerCreditLines).toEqual(["Designed by", "BlueShiu."])
    expect(SITE_META.githubUrl).toBe("https://github.com/ShiuKimBlue/protocol-security-ladder")
  })

  it("separates AnyTLS and ShadowTLS v3 and qualifies Shadowsocks", () => {
    const names = PROTOCOLS.map((p) => p.name)
    expect(names).toContain("AnyTLS")
    expect(names).toContain("ShadowTLS v3")
    expect(names.some((n) => n.includes("Shadowsocks") && n.includes("AEAD") && n.includes("2022"))).toBe(true)
  })

  it("keeps exactly one hero diamond and one closing diamond within relative bounds", () => {
    const heroes = DIAMONDS.filter((d) => d.isHero)
    const closings = DIAMONDS.filter((d) => d.isClosing)
    expect(heroes).toHaveLength(1)
    expect(closings).toHaveLength(1)
    expect(closings[0]?.offset).toBe(LAYOUT.closingOffset)

    for (const diamond of DIAMONDS) {
      expect(diamond.xRatio).toBeGreaterThanOrEqual(-0.5)
      expect(diamond.xRatio).toBeLessThanOrEqual(0.5)
      expect(diamond.scale).toBeGreaterThan(0)
    }
  })

  it("references only allowlisted public image paths", () => {
    const publicFiles = new Set([
      "/photo-1515036551567-bf1198cccc35.jpeg",
      "/photo-1519608487953-e999c86e7455.jpeg",
      "/ph1.jpg",
      "/ph3.jpg",
      "/photo-1533577116850-9cc66cad8a9b.jpeg",
      "/photo-1548191265-cc70d3d45ba1.jpeg"
    ])
    for (const protocol of PROTOCOLS) {
      expect(publicFiles.has(protocol.image)).toBe(true)
    }
  })
})
