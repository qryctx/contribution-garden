# Architecture & tooling choices

Why Contribution Garden is built the way it is — each choice optimized for
the end user's experience: zero cost, zero maintenance, works everywhere a
README renders.

## Composite action, not Docker or a JS action

- **Docker action**: slowest cold start, image pulls, Linux-only.
- **JavaScript action**: needs a bundled `dist/` committed to the repo;
  contributors must rebuild it, and reviewers can't read the bundle.
- **Composite action (chosen)**: runs the repo's own readable source with the
  runner's Node. Zero install step, ~15 s end-to-end, every line reviewable.

## Zero runtime dependencies

The renderer is one dependency-free file (`src/garden.cjs`) shared by the
Action and the web generator. No `npm install` in CI, no supply-chain
surface, nothing to break when a package is deprecated. The web copy
(`garden.js`) is synced by script and verified in CI.

## SVG + CSS animation, not SMIL or JavaScript

GitHub READMEs strip JavaScript and serve images through a proxy, so the
garden must be a self-contained animated image. CSS keyframes inside SVG
animate in README `<img>` context; SMIL also works but is harder to author
and debug. `prefers-reduced-motion` is respected.

## GraphQL contribution calendar, not scraping

One authenticated GraphQL request returns the exact calendar GitHub shows,
including quartile levels. Scraping the profile HTML would break on markup
changes and miss private contributions. Transient failures are retried
(3 attempts, backoff, 15 s timeout) so a flaky morning doesn't leave
yesterday's garden up.

## Daily cron in the user's repo, not a hosted service

A hosted renderer would mean servers, uptime, rate limits and a single point
of failure for everyone's README. Instead each user's own Action regenerates
their garden daily — infinitely scalable, free, and the SVG lives in their
repo even if this project disappears. The trade-off is a one-time workflow
file copy; the generator page produces it ready to paste.

## Floating `@v1` tag

Users reference `@v1` and receive improvements automatically. The risk is a
bad release reaching everyone at once; mitigations are CI on every PR,
palette validation for community themes, and keeping the renderer
backward-compatible (new inputs always optional with safe defaults).
Pinning `@v1.9.0` remains available for the cautious.

## Deterministic rendering

Plant species are seeded by username + theme, so a garden only changes when
the data changes — no daily visual churn, and diffs stay meaningful.

## Known trade-offs

- GitHub's image proxy caches READMEs; a fresh garden can take a few minutes
  to appear after the daily run.
- Scheduled workflows can be delayed by GitHub under load, and are disabled
  after 60 days without repository activity (the daily garden commit itself
  counts as activity once running).
- Private contributions need a PAT with `read:user`; the default
  `github.token` only sees public data.
