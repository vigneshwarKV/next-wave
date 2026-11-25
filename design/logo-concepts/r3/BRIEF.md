# NextWave logo concepts, round 3: brief for each designer

**Brand.** NextWave is KeyValue's internal community for engineers, designers, product people, QA and DevOps: a place to learn, share and build together. Adjectives: forward-moving, collective, energetic, crafted, optimistic. Audience: software people; the site is Apple-like, light, SF Pro.

**Palette.** Ink #1d1d1f · paper #f5f5f7 · spectrum blue #3d7bf7, purple #a855f7, pink #e0457b, orange #e8481c.
Use either flat fills from these colours, or the spectrum as a linearGradient (stops 0 #3d7bf7, .38 #a855f7, .72 #e0457b, 1 #e8481c). Give every gradient/mask/clipPath an id prefixed with the concept number (e.g. `g057`) so files can be shown on one page without clashes.

**SVG conventions (logo-designer skill).**
- `viewBox="0 0 512 512"`, no width/height attributes, transparent background (no full-canvas rect), unless the concept is itself a tile/badge.
- Self-contained: no external fonts, images or `<use>` of other files. Prefer paths over `<text>`; if text is unavoidable (type-led badges only) use `font-family="-apple-system, 'SF Pro Display', Helvetica, Arial, sans-serif"` with bold weights.
- Meaningful groups: `<g id="icon">`.
- Include `<title>NNN Name</title>`.
- Must survive 32 px: solid shapes or strokes ≥ 24 units on the 512 canvas, no hairlines, no gaps under ~16 units. Leave ~32–48 units of padding.
- Clean markup, integer or 1-decimal coordinates, exact angles.

**Design rules (logo-design skill).** One idea per mark, explainable in one sentence. Relevant, not literal. Simple but with one ownable detail. Not a copy of any existing logo. Each mark must be clearly different from the others.
