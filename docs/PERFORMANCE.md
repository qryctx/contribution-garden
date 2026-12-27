# Performance notes ⚡

Measured on the demo garden (205 active days) unless noted. Reproduce with
`node -e` against `src/garden.cjs` — rendering is pure string building.

## Where the cost is

| Layer | Cost | Verdict |
|---|---|---|
| Generation (Action / generator) | ~1.2 ms render, 1 GraphQL request, zero deps to install | Not a bottleneck |
| Transfer | ~121 KB raw, ~16.6 KB gzip (typical garden) | Fine for a README hero image |
| Browser paint | 61 animated elements, ~2,700 DOM nodes | The real budget — see below |

## Decisions

- **One sway animation per week-column (53), not per plant (365).**
  Animated elements dropped 214 → 61, and the staggered delay makes wind
  roll across the garden. `will-change: transform` lets the browser
  composite columns instead of repainting plants.
- **Integer coordinates.** Half-pixel precision was invisible at display
  size and cost ~10 KB.
- **Shadows only under blooms and trees.** Resting soil and sprouts carried
  a 74-byte ellipse each; removing them cut a typical garden by ~19 KB and
  an empty garden from 74 KB to 47 KB.
- **Tooltips only on active days.** `<title>` per cell is kept where it
  carries information (date + count), dropped elsewhere.
- **No `<use>` symbol dedup.** Plants vary in color, scale and species, so
  reuse is low and complexity high; gzip already collapses the repetition
  (121 KB → 16.6 KB).
- **Reduced motion respected.** `prefers-reduced-motion` disables all
  animation.

## Worst case

A garden where every day is level 4: ~281 KB raw / ~33.6 KB gzip,
~5,200 nodes, still 61 animations. Acceptable; a future lever is simplifying
petal ellipses into a single path per flower.

## Budgets for contributors

- Keep animated elements ≤ ~70 regardless of garden size.
- New species: aim ≤ 12 SVG nodes per plant.
- Check `gzip` size, not just raw bytes, before/after.
