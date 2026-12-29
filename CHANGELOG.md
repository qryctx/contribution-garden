# Changelog

## v1.24.0 — 2026-12-29
- Verification round (one-click install / org gardens / generator data path): generator data fetch and install repo-check now time out instead of hanging (a stalled API no longer leaves a blank install tab or an endless spinner)
- Unknown GitHub username in the generator now says so ("找不到用户 X") instead of a generic read failure; malformed contribution payloads fall back to clearly-labelled sample data, never rendered as real
- Org member fetch retries transient failures like the per-user fetch and fails with a friendly message; the member-cap warning only fires when the cap actually truncated the org

## v1.23.0 — 2026-12-29
- Correctness audit fixes: past-year gardens no longer mark Dec 31 as "today" or forgive it in the streak (today ring and streak grace apply only to the current period); future resting days in a current-year calendar are trimmed so they cannot end a streak, while UTC-dated evening contributions are kept
- Team gardens dedupe usernames case-insensitively in the Action and generator (listing the same gardener twice no longer double-counts); empty username input fails with a clear error instead of writing an empty garden, and org-only gardens no longer require a username
- Inputs are normalized (`theme: AUTO`, `lang: EN`, padded values work; unknown lang/scale/garden-type warn and fall back); auto theme follows the gardener's timezone date, matching the today ring
- Generator: share links carry the selected year (and `?year=` is honoured on open); team gardens in absolute scale no longer lose the sqrt(team) scaling; org GraphQL errors now surface their message

## v1.22.0 — 2026-12-29
- Three new bloom species join the rotation (12 total): cherry blossom, dandelion clock, orchid — each within the ≤12-node performance budget, seeded deterministically like the rest
- Static PNG stays generator-only for now: Action-side rasterizing would need a dependency, breaking the zero-dependency design (docs/ARCHITECTURE.md); roadmap notes the constraint

## v1.21.0 — 2026-12-29
- Org gardens: new `org:` input grows one plot for a whole GitHub organization — members fetched via GraphQL, merged like a team garden, capped at the first 50 visible members so API cost stays bounded (default token sees public members; PAT with `read:org` includes private ones)
- Member logins are validated/deduped before planting; run summary and share caption name the org

## v1.20.0 — 2026-12-29
- Theme gallery (docs/gallery.html, live on Pages): all 16 themes previewed with the same sample garden, community submissions first, then seasons and holiday editions; each card copies its `theme:` line or opens the generator pre-set to that theme
- Previews render lazily as they scroll into view, so 16 animated SVGs never jank the page; zero tracking, zero external scripts
- Generator and both READMEs link the gallery; a test keeps the gallery in sync with the theme registry

## v1.19.0 — 2026-12-29
- Milestone moments: the run summary now celebrates the highest tier reached per category (streak 7/30/100/365, total 100/500/1000/5000, trees, blooms, active days), flags 🎉 when one is reached exactly today, and includes a copy-paste share caption (zh/en)
- New `milestones` Action output; run summary follows the garden's `lang`

## v1.18.0 — 2026-12-28
- One-click install now checks your profile repo first: it uses your real default branch (not a hard-coded `main`), and if you have no profile repo yet it opens GitHub's create-repo form with the name pre-filled instead of dead-ending on a 404
- Generator invites new gardeners onto the garden wall after installing

## v1.17.0 — 2026-12-28
- One-click install: the generator's 🚀 button opens your profile repo with the workflow pre-filled (filename/value/message), plus a 3-step guide
- Fix: copied config for team gardens now carries the comma-separated usernames instead of only the repo owner
- Fix: example workflows rebase onto the actual branch (`github.ref_name`) instead of assuming `main`; README quick-starts synced with the generator (concurrency guard, dark twin)
- Fix: "demo garden" no longer leaves the generate button disabled

## v1.16.0 — 2026-12-28
- Accessibility: every theme's text now meets WCAG AA contrast on the sky (muted text darkened where needed), guarded by a test
- Action outputs (total / active-days / blooms / streak) + run summary stats table
- Generator: dark-version preview toggle and loading state

## v1.15.0 — 2026-12-28
- Team gardens: comma-separated `username: alice,bob,carol` merges calendars by date, levels by fixed thresholds scaled by sqrt(team size)
- New `title` input for a custom garden heading
- Generator supports team input too; garden wall (docs/WALL.md) for real gardens in the wild

## v1.14.0 — 2026-12-28
- Generator: scale toggle (quartile/absolute), year picker, dark-twin toggle
- Generator: copied Action config now includes dark-output, timezone (auto-detected), scale/year, concurrency and rebase-before-push
- Generator: shareable URLs (?user=&theme=&type=&lang=&scale=), copy dark-mode <picture> snippet, username validation

## v1.13.0 — 2026-12-28
- Fix: `scale: absolute` now actually applies fixed thresholds (1–2/3–5/6–9/10–19/20+); it was previously accepted but ignored
- Fix: weekday rows now follow the real calendar (Sunday on top, like GitHub) instead of assuming the first day is Monday
- Fix: invalid `garden-type` falls back to flowers instead of bare stems; accent colors are validated
- Year gardens label their stats with the year; invalid years warn and fall back
- Visual snapshot test uses a fixed calendar so CI no longer breaks overnight

## v1.12.0 — 2026-12-27
- Three new bloom species: hydrangea, iris, poppy (nine in rotation)
- Species-request issue template: ask for new plants and creatures
- Visual snapshot test uses a fixed calendar, so CI no longer breaks overnight

## v1.11.0 — 2026-12-27
- scale: absolute — fixed thresholds so gardens compare across people
- year: 2025 — grow a specific year's garden
- Visual snapshot test guards against accidental rendering changes

## v1.10.0 — 2026-12-27
- Reliability: GraphQL request retried with backoff and timeout
- Example workflow: concurrency guard, rebase-before-push, dark twin on
- docs/ARCHITECTURE.md explaining every tooling choice; troubleshooting FAQ

## v1.9.0 — 2026-12-27
- Performance deep-dive (docs/PERFORMANCE.md): shadows only under blooms,
  will-change compositing for column sway. Typical garden 140KB → 121KB
  (gzip 18.0KB → 16.6KB); empty garden 74KB → 47KB.

## v1.8.0 — 2026-12-27
- The garden cat grows with your contributions, wears a scarf in winter,
  a flower after 30 blooms and a crown on a 30-day streak
- Achievement badges: first bloom, first tree, streaks, 100/500 contributions
- Social share card (OG image) for the generator page

## v1.7.0 — 2026-12-27
- Holiday editions: theme:auto dresses up for Lunar New Year, Mid-Autumn,
  Christmas, New Year, Halloween and Valentine's (lanterns, fireworks,
  pumpkins, mooncakes…)
- Dark-mode twin: new dark-output input for <picture> READMEs

## v1.6.0 — 2026-12-27
- Performance: one sway animation per week-column instead of per plant
  (214 → 61 animated elements), integer coordinates, leaner shadows/titles.
  Typical garden: 172KB → 139KB (gzip 21.4KB → 17.7KB), render 35% faster.

## v1.5.0 — 2026-12-27
- English gardens: new `lang` input (zh/en), language toggle in the generator
- `timezone` input so the today marker matches your day
- Security: community palettes are validated before reaching the SVG
- Leaner SVG, CI on every PR, friendlier errors, updated contributing guide

## v1.4.0 — 2026-12-27
- Garden types: flower, vegetable (with scarecrow), orchard, forest,
  aquarium (swimming fish) and space — combinable with every theme
- New `garden-type` action input; type picker in the web generator

## v1.3.0 — 2026-12-27
- A more varied garden: roses, open tulips, lotus, bellflowers, mushrooms,
  ferns, grass tufts, pine and blossom trees join the original species
- Butterflies and a bee wander the garden; a cat naps by the picket fence
  (and wakes up on a 3+ day streak)
- Theme scenery: falling sakura petals, ocean waves, desert cacti,
  candy lollipops, ink-wash mountains

## v1.2.0 — 2026-12-27
- Community themes: anyone can add a style with one JSON file (docs/THEMES.md)
- Five new themes: sakura, ocean, desert, candy, ink
- Theme-request and bug-report issue templates, PR template
- Preview script for theme authors

## v1.1.0 — 2026-12-27
- `theme: auto` — the garden follows the real seasons
- Primary programming language tints the accent flowers (shown in the footer)
- 7+ day streaks earn a sunshine badge
- Today is circled with a dashed ring
- First month label is no longer skipped
- Generator page copy polished for launch

## v1.0.0 — 2026-12-27
- First release: five themes, animated SVG, GitHub Action + web generator
