# AGENTS.md — STRIKE XI Engineering Conventions

Guidance for AI coding agents working in this repository. Read before
making changes.

## Project

STRIKE XI — a single-page, frontend-only 3D landing site for a cricket
equipment brand. Next.js 15 App Router + React 19 + TypeScript (strict,
`noUncheckedIndexedAccess`) + Tailwind 3.4 + Three.js/R3F + GSAP +
Motion + Lenis. **No backend, no database, no auth, no cart, no
multi-page routing** — in-page anchors only (`home`, `equipment`,
`collection`, `story`, `contact`).

## Environment (this workspace)

- Node lives at `D:\Landing_page\demo\.tools\node` (portable install).
  Prepend it to PATH in every shell:
  `export PATH="/d/Landing_page/demo/.tools/node:$PATH"`
- **The system drive (C:) is full.** Never install caches or browsers
  to C:. Playwright browsers are redirected via `PLAYWRIGHT_BROWSERS_PATH`
  (set in `playwright.config.ts`) to `D:\Landing_page\demo\.tools\ms-playwright`.
  When installing browsers manually, pass the same env var.
  For long builds, redirect temp off C: as well:
  `export TEMP="D:/Landing_page/demo/.tools/tmp" && export TMP="$TEMP"`.
- Set `NEXT_TELEMETRY_DISABLED=1` to keep build logs free of
  blocked-network telemetry noise.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (0 errors required; 4 `<img>` warnings are accepted) |
| `npm run typecheck` | `tsc --noEmit` (must be clean) |
| `npm run check:assets` | Asset integrity scan (`scripts/check-assets.mjs`) |
| `npm test` | Asset check + Playwright suite (builds + serves production) |

## Hard rules

1. **Copy lives only in `lib/content.ts`.** Never rephrase or duplicate
   user-facing text inside components; import it.
2. **One motion loop.** Lenis + GSAP ticker (`MotionProvider`) drives
   scroll; GSAP owns scroll animation, Motion owns pointer animation,
   R3F owns idle 3D animation. Never add another rAF loop.
3. **Every 3D scene is dynamically imported with `ssr: false`** from its
   section component — three.js must stay out of the initial chunk.
4. **Wrap every canvas in `VisibilityGate`** (render-prop) so frameloop
   is `never` while off-screen.
5. **Respect budgets** (`lib/budgets.ts`): particles/DPR/pin heights are
   per device tier; initial JS ≤ 250 KB gz; 3D chunk ≤ 700 KB gz.
6. **`prefers-reduced-motion`**: every animation has a static or
   quick-fade path. Loader, reveals, parallax and the pinned scroll
   sequence all have reduced-motion variants.
7. **lucide-react 1.92 has no brand icons** (Instagram/Twitter/Youtube
   were removed upstream). Use neutral icons only.
8. **Barlow_Condensed is not a variable font** — `next/font` requires
   an explicit `weight` array.
9. **All GSAP work happens inside `useGSAP`** contexts with cleanup;
   kill ScrollTriggers on unmount.
10. **Raw `<img>` for SVG art is intentional** (4 accepted lint
    warnings): `next/image` adds nothing for local SVG and interferes
    with `ParallaxLayer` transforms.

## Testing notes

- The loader **unmounts** when done — wait for
  `[data-testid="loader"]` count 0, not opacity.
- Never `mouse.wheel` over the Viewer canvas: OrbitControls captures
  wheel for camera zoom (by design). Scroll with `window.scrollTo` /
  `scrollIntoViewIfNeeded`.
- `npm test` runs the asset check first, then Playwright against a
  production build (`webServer` builds and serves). The browser path
  redirect lives in `playwright.config.ts`.

## Architecture map

```
app/                     App Router: layout (fonts/providers/chrome), page (7 sections)
components/
  animations/            RevealText (SplitText reveals), ParallaxLayer
  layout/                Navbar, MobileMenu, CustomCursor, ScrollProgressIndicator, Footer
  sections/              Loader, Hero, ScrollReveal, Collection(+item), Viewer,
                         Stadium, BrandStory, FinalCTA
  three/
    models/              CricketBat, CricketBall (procedural)
    scenes/              HeroScene, RevealScene, ViewerScene, StadiumScene, ClosingScene
    shared/              StudioLightingRig, ParallaxRig, VisibilityGate
    effects/             ParticleField
  providers/             CapabilityProvider (tier/WebGL), MotionProvider (Lenis+GSAP)
  ui/                    Logo, SectionHeading, TechnicalAnnotation, MagneticButton,
                         ScrollIndicator, Hotspot
hooks/                   useReducedMotion, useWebGLSupport, useDeviceTier,
                         useSectionNav, useAssetProgress, useHotspotProjection
lib/
  content.ts             ALL user-facing copy (single source of truth)
  budgets.ts             Device-tier budgets + frame governor constants
  progress-store.ts      Weighted loader progress (fonts 20 / scene 60 / images 20)
  motion/                gsap.ts (plugin registration singleton), tokens.ts
  three/                 profiles, materials (seeded-canvas PBR), geometry,
                         choreography (scroll keyframes), disposal
scripts/check-assets.mjs Asset integrity scan
tests/landing.spec.ts    Playwright suite
```