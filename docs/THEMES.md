# Community Themes 🎨

Contribution Garden is meant to grow with its community. Anyone can add a
new garden style — no build step, no dependencies, just one JSON file.

## Use a community theme

Set `theme:` in your workflow to the theme id:

```yaml
- uses: qryctx/contribution-garden@v1
  with:
    theme: sakura   # or ocean / desert / candy / ink / your theme
```

## Gallery

Live previews of every theme (community first), with one-click copy of the
`theme:` line: https://qryctx.github.io/contribution-garden/docs/gallery.html

| Sakura 🌸 | Ocean 🌊 | Desert 🏜️ | Candy 🍬 | Ink 🖋️ |
|---|---|---|---|---|
| ![sakura](demo-sakura.svg) | ![ocean](demo-ocean.svg) | ![desert](demo-desert.svg) | ![candy](demo-candy.svg) | ![ink](demo-ink.svg) |

## Add your theme (5 minutes)

1. Copy an existing file in [`themes/`](../themes) to `themes/<your-theme>.json`
   and edit the palette. The schema:

   ```json
   {
     "id": "your-theme",
     "name": "Your Theme",
     "author": "your-github-username",
     "description": "One line about the mood",
     "palette": {
       "sky": ["#top-color", "#bottom-color"],
       "hill1": "#far-hill", "hill2": "#near-hill",
       "soil": "#resting-soil", "furrow": "#soil-rows",
       "leaf": "#leaves", "leafDark": "#tree-canopy", "stem": "#stems",
       "flower": ["#a", "#b", "#c", "#d", "#e"],
       "center": "#flower-center", "sun": "#sun",
       "ink": "#title-text", "muted": "#subtitle-text",
       "panel": "rgba(255,255,255,.5)"
     }
   }
   ```

2. Generate a preview and eyeball it:

   ```bash
   node scripts/preview-theme.mjs your-theme
   # writes docs/demo-your-theme.svg — open it in a browser
   ```

3. Run the tests: `npm test`
4. Open a pull request with your JSON + preview SVG. That's it — once merged,
   everyone can use your theme by name, and your name stays on it forever.

## Design tips

- Keep title text (`ink`) readable against the sky.
- Flowers should pop against the soil — that's the whole point.
- Dark themes: use a translucent white `panel` like the night theme.
- Check both a lush garden and a sparse one; most gardens start sparse.

## Bigger ideas

New flower species, weather effects, and seasonal touches live in
`src/garden.cjs` (`plant()` and the sky decorations). See
[CONTRIBUTING.md](../CONTRIBUTING.md). If you're not sure where to start,
open a theme-request issue — someone may grow it for you. 🌱
