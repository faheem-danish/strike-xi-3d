# STRIKE XI

A single-page cricket equipment campaign built with Next.js, TypeScript, React Three Fiber, GSAP, Motion and Lenis.

The studio hero loads immediately from responsive WebP imagery. A shared WebGL scene takes over as visitors scroll and shows the bat profile, willow grain, grip and the ball seam. The equipment index covers eight categories, and the bat inspector supports drag, pinch, keyboard controls and technical hotspots. The campaign and technical details remain available with reduced motion or unavailable WebGL.

## Run locally

```powershell
$env:Path = "D:\Landing_page\demo\.tools\node;$env:Path"
$env:TEMP = "D:\Landing_page\demo\.tools\tmp"
$env:TMP = $env:TEMP
$env:NEXT_TELEMETRY_DISABLED = "1"
npm run dev
```

Open http://localhost:3000. Use `npm run build` and `npm run start` for production. For verification, run `npm run lint`, `npm run typecheck` and `npm test`. The Playwright installation is configured under `../.tools/ms-playwright`. Set `STRIKE_XI_PREVIEW_URL` to run the suite against an already running preview.

See [campaign assets](docs/assets.md) for artwork provenance and generation prompts. The local font licenses are in `app/fonts`.
