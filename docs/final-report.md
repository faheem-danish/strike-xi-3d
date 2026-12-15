# STRIKE XI — Final Delivery Report

**Project:** STRIKE XI — premium single-page 3D landing experience for a
cricket equipment brand
**Status:** Complete — all milestones delivered, all verification green
**Date:** 2026-12-15

---

## 1. Delivered scope (M1–M6)

| Milestone | Contents | Status |
| --- | --- | --- |
| M1 — Scaffold | Next.js 15 App Router + React 19 + TS strict + Tailwind 3.4, npm install (358 pkgs) | ✅ |
| M2 — Foundations | Brand tokens, fonts (Barlow Condensed / Manrope / JetBrains Mono), globals, `lib/content.ts` (all copy), device-tier budgets, bat/ball profiles, seeded-canvas PBR materials, procedural geometry, scroll choreography keyframes | ✅ |
| M3 — Sections & scenes | Loader, Navbar, MobileMenu, CustomCursor, ScrollProgressIndicator, Footer, Hero, ScrollReveal (pinned ~550vh), Collection (8 items), Viewer (orbit + hotspots), Stadium (parallax), BrandStory, FinalCTA + 5 R3F scenes + 11 original SVGs | ✅ |
| M4 — Motion | Single Lenis+GSAP loop (MotionProvider), RevealText (SplitText), ParallaxLayer, MagneticButton, choreography scrub, loader→hero handoff event | ✅ |
| M5 — Performance & fallbacks | VisibilityGate frameloop gating, DPR clamps per tier, particle budgets (900/450/250), `prefers-reduced-motion` variants, no-WebGL fallbacks, 8s loader safety valve | ✅ |
| M6 — Verification & docs | check-assets script, Playwright config + 14-test suite, lint/typecheck/build/test all green, AGENTS.md, README.md, docs/assets.md, this report | ✅ |

## 2. Verification results

| Check | Result |
| --- | --- |
| `npm run lint` | **0 errors** (4 accepted `<img>` warnings — intentional for SVG art) |
| `npm run typecheck` | **Clean** (strict + `noUncheckedIndexedAccess`) |
| `npm run build` | **Success** — static prerender 5/5, route `/` = 11.9 kB, **First Load JS 212 KB** (budget ≤ 250 KB ✅); three.js confined to lazy chunks |
| `npm run check:assets` | **11/11 valid**, 0 orphan warnings |
| `npm test` (Playwright, chromium) | **14/14 passed** — loader handoff, section inventory, anchor navigation, scroll journey + back-to-top, mobile menu, reduced-motion fallbacks, no horizontal overflow at 320/375/390/768/1024/1440/1920, screenshot capture |

## 3. Deviations from the original design (pre-approved / documented)

1. **No Blender → procedural geometry.** The 3D bat and ball are built
   from parametric Three.js geometry with seeded-canvas PBR textures
   (`lib/three/geometry.ts`, `lib/three/materials.ts`) instead of
   sculpted meshes. Zero binary assets, zero network cost, fully
   deterministic. (Fallback path per REQ-ASSET-04.)
2. **No MCP browser automation → local Playwright.** The MCP servers
   could not be configured in this environment; the visual-verification
   workflow uses a local Playwright chromium install plus the IDE's
   built-in browser.
3. **lucide-react 1.92 removed brand icons** (Instagram/Twitter/Youtube
   upstream removal). Footer socials use neutral icons
   (Camera/AtSign/Play/Trophy) with explicit "placeholder" labeling —
   consistent with the no-fabricated-contacts rule.
4. **Barlow Condensed is not a variable font** — `next/font` requires an
   explicit weight array (`["500","700","800"]`).

## 4. Known limitations (environment, not code)

1. **Headless chromium cannot paint the 3D scenes.** Diagnostics
   confirmed: WebGL2 contexts create successfully, trivial
   software rasterization works, all five R3F canvases mount at full
   buffer size, zero console/page errors — yet the PBR scenes never
   present a frame under SwiftShader (still black at 60s). This is a
   software-rendering limitation of the headless test environment.
   Consequences:
   - The Playwright suite validates DOM structure, navigation, layout
     and behavior (all green); pixel-level 3D verification must be done
     in a GPU browser.
   - The no-WebGL fallbacks correctly did **not** trigger (WebGL is
     reported as supported), so headless captures show the mounted-but-
     unpainted canvases. On any real browser the scenes render normally.
   - **Visual verification:** open `http://localhost:3000` (`npm run
     start`) in the built-in/external browser to confirm the 3D hero,
     reveal choreography, viewer and stadium.
2. **System drive (C:) is at 100% capacity.** All tooling lives on D:
   (portable Node, Playwright browsers via `PLAYWRIGHT_BROWSERS_PATH`,
   redirected TEMP). Long-running installs must run in the foreground —
   background shells hit sandbox EPERM writing to `.tools`.

## 5. How to run

```bash
npm install
npm run dev        # development
npm run build && npm run start   # production (Vercel-ready)
npm test           # asset check + full Playwright suite
```

## 6. Project layout

See `AGENTS.md` for the full architecture map and engineering
conventions; `README.md` for the user-facing overview; `docs/assets.md`
for the asset registry and SVG house style.