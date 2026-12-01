---
name: project-mockups
description: Create faithful portfolio cover images from a project logo and a real interface reference. Use for mobile or desktop/web project mockups; do not use for illustrations or new product UI.
---

# Project Mockups

Create a polished 3:2 project-card image while keeping the supplied interface exactly recognizable.

## Inputs

Require only:

- a logo (optional); and
- a real screenshot or interface reference.

Prefer a logo with transparency; the helper keeps its silhouette and renders it in the light
monochrome treatment used by the Norea cover.

Inspect the reference before choosing the mode. A phone interface uses `mobile`; a dashboard,
website, or desktop interface uses `web`. Do not invent UI, replace real copy, or use generated
interface elements when a real reference is available.

## Visual standard

Match the Norea cover treatment: near-black background, restrained ambient glow, clean margins,
and a subtle sense of depth. The real reference is the focal point.

- With a logo, reserve quiet space for it on the left and position the mockup on the right.
- Without a logo, center only the mockup.
- `mobile` adds a minimal phone frame.
- `web` adds a minimal browser frame; never present a website as a phone.
- Keep the frame and perspective understated. The screenshot must remain legible and unwarped.

## Generate

Run the deterministic helper, which preserves the supplied reference instead of recreating it:

```bash
node skills/project-mockups/scripts/create-project-mockup.mjs \
  --type web \
  --logo /absolute/path/to/logo.svg \
  --reference /absolute/path/to/interface.png \
  --output src/assets/project-example-mockup.webp
```

Omit `--logo` for a centered mockup. Use `--type mobile` for app screenshots. The output must be
WebP at 1200×800 and should be imported by the portfolio component only after visual inspection.

## Verification

1. Inspect the output: logo, authentic UI, and no cropped essential content.
2. Confirm that `skills/` is outside `src/` and therefore absent from Astro's production bundle.
3. Run `pnpm format:check`, `pnpm lint`, and `pnpm build` after wiring a new image into a card.
