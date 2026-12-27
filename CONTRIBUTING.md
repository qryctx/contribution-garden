# Contributing

Thanks for helping the garden grow! 🌱

## Add a theme (easiest, no code)
One JSON palette file in `themes/` — full guide in
[docs/THEMES.md](docs/THEMES.md). Generate a preview with
`node scripts/preview-theme.mjs <id>`.

## Add a species or garden type
Plant drawing lives in `plant()` in `src/garden.cjs`, organized by level
(1 sprout … 4 bloom, 5 tree) and garden type (`flower`, `vegetable`,
`orchard`, `forest`, `aquarium`, `space`). Add yours to the rotation with
basic SVG shapes (circles, ellipses, paths) so it renders everywhere.
Keep it dependency-free.

## Ground rules
- No new runtime dependencies; the renderer stays a single file.
- Community palettes are validated (`validatePalette`) — plain colors only.
- After editing `src/garden.cjs`, run `npm run sync-web` so the web
  generator copy (`garden.js`) stays identical. CI checks this.
- `npm test` passes; new themes/types get a demo SVG in `docs/`.
