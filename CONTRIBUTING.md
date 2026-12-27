# Contributing

Thanks for helping the garden grow! 🌱

## Add a theme
A theme is a palette object in `src/garden.cjs` (`THEMES`). Copy an existing
theme, change the colors, and add a preview:

```bash
node -e "const fs=require('fs');const G=require('./src/garden.cjs');fs.writeFileSync('docs/demo-<name>.svg',G.renderGardenSVG(G.demoDays('demo'),'demo','<name>','sample data'))"
```

## Add a flower species
Flower drawing lives in `plant()` in `src/garden.cjs`. Level 4 picks a species
at random — add yours to the rotation. Keep it dependency-free and drawn with
basic SVG shapes (circles, ellipses, paths) so it renders everywhere.

## Before you open a PR
- `npm test` passes
- The demo SVG still renders and animates
- No new runtime dependencies
