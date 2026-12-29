# 🌱 Contribution Garden

**Turn your GitHub contribution graph into a living garden.**

Busy days bloom — twelve species: daisy, sunflower, lavender, rose, tulip, lotus, hydrangea, iris, poppy, cherry blossom, dandelion, orchid. Quiet days
rest. A truly prolific day grows into a tree. Butterflies wander, a bee
makes its rounds, and a cat naps by the picket fence.
The garden is an animated SVG — plants sway, clouds drift, the sun slowly
turns — and it lives right in your profile README, regrowing itself every day.

![Contribution Garden — spring theme](docs/demo-spring.svg)

*Demo garden above uses sample data. Yours grows from your real contributions.*

[简体中文](README.zh-CN.md) · [Live generator](https://qryctx.github.io/contribution-garden/)

## How it grows

| Contributions | In the garden |
|---|---|
| none | resting soil |
| a few | a sprout |
| some | green leaves |
| active | a tulip |
| prolific | one of twelve species in full bloom |
| 20+ in a day | a tree 🌳 |

Keep a streak of 3+ days and the sun comes out. Take a break and the land
simply rests — no punishment, just a gentle reminder to come back and water it.

## Quick start (2 minutes)

Fastest: open the [live generator](https://qryctx.github.io/contribution-garden/),
type your username, pick a look, and click **🚀 Install to my profile repo** —
GitHub opens your profile repository with the workflow pre-filled; just commit.

Or do it by hand:

1. In your **profile repository** (`your-username/your-username`), add this
   workflow as `.github/workflows/garden.yml`:

   ```yaml
   name: Contribution Garden
   on:
     schedule: [{ cron: "17 3 * * *" }]
     workflow_dispatch:
   permissions:
     contents: write
   concurrency:
     group: contribution-garden
     cancel-in-progress: false
   jobs:
     garden:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: qryctx/contribution-garden@v1
           with:
             theme: auto     # auto (by season) | spring | summer | autumn | winter | night
             dark-output: garden-dark.svg
         - run: |
             git config user.name "github-actions[bot]"
             git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
             git add garden.svg garden-dark.svg
             git commit -m "🌱 garden update" || exit 0
             git pull --rebase origin "${{ github.ref_name }}" || true
             git push
   ```

2. Run it once from the **Actions** tab (or wait for the daily schedule).
3. Add this to your profile README (follows the reader's dark/light theme):

   ```html
   <picture>
     <source media="(prefers-color-scheme: dark)" srcset="garden-dark.svg">
     <img alt="My contribution garden" src="garden.svg">
   </picture>
   ```

That's it. No server, no sign-up — the garden grows inside your own repo
using GitHub Actions, and updates itself daily.

## Themes

| Spring 🌸 | Summer 🌻 | Autumn 🍂 | Winter ❄️ | Night 🌙 |
|---|---|---|---|---|
| ![spring](docs/demo-spring.svg) | ![summer](docs/demo-summer.svg) | ![autumn](docs/demo-autumn.svg) | ![winter](docs/demo-winter.svg) | ![night](docs/demo-night.svg) |

Night has a moon, stars and fireflies. Winter snows. Autumn drops leaves.
With `theme: auto` the garden changes with the real seasons.

Your primary programming language tints the accent flowers — a JavaScript
dev gets yellow blooms, a Rust dev gets orange ones. A 7+ day streak earns
a sunshine badge, and today is circled so you can spot it at a glance.

## Holiday editions 🎉

With `theme: auto`, your garden dresses up for festivals by itself:
**Lunar New Year** 🧧 (lanterns & fireworks), **Mid-Autumn** 🌕 (moon, rabbit,
mooncakes), **Christmas** 🎄, **New Year** 🎆, **Halloween** 🎃 and
**Valentine's** 💗. Each can also be set explicitly, e.g. `theme: lunar`.

![lunar](docs/demo-lunar.svg)

## Dark-mode twin 🌙

Add `dark-output: garden-dark.svg` and your README can follow the reader's
GitHub theme:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="garden-dark.svg">
  <img alt="My contribution garden" src="garden.svg">
</picture>
```

## Garden types 🧺

Not everyone wants flowers. Pick a whole different world with `garden-type`:

| Type | What grows |
|---|---|
| `flower` 🌷 | twelve species: daisy, sunflower, lavender, rose, tulip, lotus, hydrangea, iris, poppy, cherry blossom, dandelion, orchid |
| `vegetable` 🥕 | tomatoes, pumpkins, carrots, corn, eggplants — plus a scarecrow |
| `orchard` 🍎 | apple, pear, peach, lemon and cherry trees, grapes, strawberries |
| `forest` 🌲 | pines, birches, oaks, mushrooms and ferns |
| `aquarium` 🐠 | coral, anemones, starfish, shells — fish swim by |
| `space` 🚀 | ringed planets, rockets, comets, moons and UFOs |

![vegetable](docs/demo-type-vegetable.svg)
![aquarium](docs/demo-type-aquarium.svg)

Types combine with any theme: a night aquarium, a sakura orchard, a candy
vegetable patch — 6 types × 10 themes = 60 gardens, before community themes.

## Community themes 🎨

Beyond the five seasonal themes, the community grows new styles:
**sakura** 🌸, **ocean** 🌊, **desert** 🏜️, **candy** 🍬 and **ink** 🖋️
(Chinese ink-wash) are ready to use — just set `theme: sakura` etc.

Want your own style in everyone's README? A theme is a single JSON palette
file. Browse every theme live in the [theme gallery](https://qryctx.github.io/contribution-garden/docs/gallery.html)
(community submissions first), then see the [5-minute guide](docs/THEMES.md) —
your name stays on your theme forever.

## Team gardens 👥

Pass comma-separated usernames and the whole crew grows one plot together —
counts merge by date and levels use fixed thresholds scaled by team size:

```yaml
with:
  username: alice,bob,carol
  title: "Our team's garden"   # optional heading
```

## Org gardens 🏢

One plot for a whole organization — members are fetched automatically
(first 50 visible members, so API cost stays bounded) and merged like a
team garden:

```yaml
with:
  org: your-org
  title: "Our org garden"   # optional heading
```

The default token sees public members; pass a PAT with `read:org` to
include private members.

## Garden wall 🌻

See real gardens in the wild — and add yours — on the
[garden wall](docs/WALL.md).

## Options

| Input | Default | Description |
|---|---|---|
| `username` | repository owner | Whose garden to grow; comma-separated for a team garden |
| `org` | — | Organization login: one garden for the whole org (first 50 visible members; overrides `username`) |
| `title` | username / team list | Optional garden heading |
| `scale` | `quartile` | `quartile` (GitHub coloring) / `absolute` (fixed thresholds 1–2/3–5/6–9/10–19/20+, comparable across people) |
| `year` | last 12 months | e.g. `2025` — grow a specific year's garden |
| `lang` | `zh` | `zh` / `en` — language inside the garden |
| `timezone` | UTC | IANA timezone for the today marker, e.g. `Asia/Shanghai` |
| `garden-type` | `flower` | `flower` / `vegetable` / `orchard` / `forest` / `aquarium` / `space` |
| `dark-output` | — | Optional night-twin path for `<picture>` dark mode |
| `theme` | `spring` | `auto` (follows the season), a built-in theme, or any [community theme](docs/THEMES.md) id |
| `output` | `garden.svg` | Where to write the SVG |
| `token` | `${{ github.token }}` | Token for reading the contribution calendar |

> Note: the default `github.token` can read public contribution data. If your
> garden looks empty while your profile graph is full (private contributions),
> pass a personal access token with `read:user` scope as `token`.

## Try it without installing

Open the [live generator](https://qryctx.github.io/contribution-garden/),
type any GitHub username, pick a theme, and download the SVG/PNG or copy the
README snippet.

## Outputs

The Action exposes `total`, `active-days`, `blooms`, `streak` and
`milestones` outputs and writes a stats table to the run summary — handy for
workflows that react to bloom days or streak milestones. The summary also
celebrates milestone moments (first tree, 30/100-day streaks, 500
contributions…) and includes a copy-paste share caption for posting your
garden.

## How it works

- `src/garden.cjs` — a dependency-free renderer: contribution days in,
  animated SVG out. The same code powers the web generator and the Action.
- `src/generate.mjs` — fetches the contribution calendar from the GitHub
  GraphQL API and writes the SVG.
- Animation is pure CSS inside the SVG, so it plays in GitHub READMEs and
  respects `prefers-reduced-motion`.

## Contributing

See the [roadmap](docs/ROADMAP.md) for what is shipped and what is next.


New themes, flower species and seasonal touches are very welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md). A theme is just a palette object in
`src/garden.cjs`.

## License

[MIT](LICENSE)

## Troubleshooting

- **Garden looks emptier than my graph** — private contributions need a PAT
  with `read:user` passed as `token:`; the default token sees public data only.
- **Workflow didn't run** — scheduled runs can be delayed by GitHub; also
  check Settings → Actions → General → Workflow permissions is set to
  "Read and write". Run it manually once from the Actions tab to verify.
- **README shows yesterday's garden** — GitHub's image cache can lag a few
  minutes after the daily commit.
- **Push rejected in the workflow** — the example workflow rebases before
  pushing; make sure you copied the latest version.

Architecture rationale: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
Performance: [docs/PERFORMANCE.md](docs/PERFORMANCE.md)
