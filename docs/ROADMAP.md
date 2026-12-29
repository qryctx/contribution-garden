# 🗺️ Roadmap

Where Contribution Garden stands and what comes next. Honest version:
the product is feature-complete for v1; the bottleneck now is discovery,
not features.

## Shipped (v1.24)

- **Renderer** — dependency-free animated SVG, 12 bloom species, 6 garden
  types (flower/vegetable/orchard/forest/aquarium/space), growing cat,
  achievement badges, streak sunshine, today ring
- **Themes** — 5 seasonal + `auto`, 6 holiday editions (lunar new year,
  mid-autumn, christmas, new year, halloween, valentine), 5 community
  palettes via JSON, WCAG AA text contrast guarded by tests
- **Action** — daily regeneration in your own repo, dark-mode twin,
  `scale: absolute`, `year:`, team gardens, custom title, outputs +
  run summary, retries, friendly errors
- **Generator** — live preview, theme/type/scale/year pickers, dark
  preview, shareable URLs, one-click install to your profile repo,
  SVG/PNG download, copy-paste configs
- **Community** — theme + species request templates, garden wall,
  Marketplace listing, CI with visual snapshot guard
- **Correctness** — past-year today/streak honesty, future-day trim,
  team dedupe, input normalization, share-link year (v1.23 audit)

## Next, in priority order

### P0 — Discovery (the real bottleneck)
- [ ] Cold-start posts (linux.do / Show HN / X) — drafts ready, awaiting
      maintainer go-ahead
- [~] One-click install verified by code + live API probes (2026-12-29):
      profile-repo/default-branch lookup, no-profile-repo create-form
      redirect, non-main branch URL encoding, timeout fallback. A true
      fresh-account click-through still needs a human with a new account

### P1 — Retention & sharing
- [x] Milestone moments worth screenshotting (first tree, 100-day streak)
      with a share caption in the run summary (v1.19)
- [x] Garden wall growth: invite every new user from the generator
- [x] Theme gallery with live previews, community submissions first,
      copy-the-config + open-in-generator per theme (v1.20)

### P2 — New surfaces
- [x] Org gardens (whole organization in one plot, first 50 visible
      members, API cost bounded) (v1.21; member merge simulated against
      real public org data 2026-12-29 — GraphQL path itself still
      unexercised without an org token)
- [ ] Static PNG in the Action (generator already downloads PNG;
      Action-side rasterizing needs a dependency, breaking the
      zero-dependency rule — needs a dependency-free path or stays
      generator-only)
- [x] More species: cherry blossom, dandelion clock, orchid (12 total)
      (v1.22) — community requests stay open

### Explicitly not doing
- Hosted service / accounts — zero-server is the design
- Tracking or analytics in generated gardens
