# null3D Island Sandbox

A self-contained, single-page **Island Sandbox** demonstrating **[null3D](https://null3d.dev)** ([github.com/null3d-engine/null3d](https://github.com/null3d-engine/null3d), `@null3d/engine` 0.3.5) with **Vite**, **React**, **shadcn/ui**, and **Bun**.

## What is null3D?

null3D is a high-performance 3D engine for the web, built for games and heavy 3D apps. Its Rust core runs on worker threads, it draws with **WebGPU** or **WebGL2**, and one sketch runs on a wide range of devices. Add-on packages load only when a scene imports them: terrain, water, grass, wind, and camera controls in this demo.

## What This Demo Showcases

- **Live island scene**: sculpted `@null3d/terrain` island, `@null3d/water` ocean, `@null3d/grass` swaying in a `@null3d/wind` field, sky, and `timeOfDay` lighting.
- **Orbit and fly cameras** via `@null3d/controls`, with Overview / Shoreline / Low Grass presets and an auto-spin toggle.
- **Collapsible HUD** (shadcn/ui): time of day, wind strength, water level, wave chop, grass density, and a live renderer readout (FPS, frame time, WebGPU vs WebGL2, triangles, objects, draw calls).
- **WebGL2 fallback notice** when the browser has no WebGPU.

## How to Run

```bash
cd apps/null3d
bun install
bun run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The page needs a secure context (`localhost` is enough) and a browser with WebGPU or WebGL2.

Other scripts:

```bash
bun run typecheck   # Strict TypeScript check (tsc --noEmit)
bun run build       # Typecheck + production Vite bundle
bun run preview     # Preview the production build locally
```

Drag the canvas to orbit, scroll to zoom, and collapse the HUD to view the island full-bleed. Fly mode uses WASD, R/F, and drag-to-look.
