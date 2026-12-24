# null3D Island Sandbox — Plan

## Goal

Build a self-contained, single-page **null3D Island Sandbox** under `apps/null3d/` that shows `@null3d/engine` drawing a live island (terrain, ocean, wind-blown grass, day/night sky) with a collapsible HUD for time of day, wind, water, camera, and renderer stats.

## Single-User MVP + Explicit Outs

### Ships in MVP

- Full-bleed 3D island scene powered by `@null3d/engine` (WebGPU with automatic WebGL2 fallback): sculpted terrain, animated ocean, swaying grass, sky, and dynamic day/night lighting.
- Orbit camera with mouse/touch, plus camera presets (Overview, Shoreline, Low Grass) and an Orbit Auto-Spin toggle.
- Collapsible HUD: Time of Day slider + Dawn / Noon / Golden hour / Night presets; Wind Strength slider; Water Level / Wave Chop slider; live FPS, frame time, backend (`WebGPU` vs `WebGL2`), and scene stats.
- Grass density preset (Low / Medium / High) so the FPS readout visibly responds.
- Graceful notice when WebGPU is missing and WebGL2 fallback is active; no crash if the GPU path fails.
- Self-contained run: `cd apps/null3d && bun install && bun run dev` with no backend and no secrets.

### Explicitly Out of Scope

- Backend, auth, persistence, multiplayer, or Cloudflare Pages deploy config.
- Recreating the official Mediterranean-town Island showcase (houses, traffic, birds, layout JSON).
- Three.js compatibility-mode comparison (optional; grass density already shows FPS response).
- First-person walk mode. Orbit, named presets, and an optional fly toggle cover inspection.
- Custom WGSL materials, glTF assets, or audio.

## Outcome-Oriented Vertical Slices

1. **Scaffold & engine boot**: `apps/null3d/bunfig.toml` (`minimumReleaseAge = 259200` plus `@null3d/*` excludes), official `@null3d/cli create` (or Vite + `@null3d/vite-plugin`), React + shadcn HUD shell, canvas boot with WebGL2 fallback notice.
2. **Island world**: terrain height field as an island, ocean around it, sky + `timeOfDay` lighting, wind field, grass on land above the waterline.
3. **HUD controls**: page ↔ sketch messages for time, wind, water level/chop, camera presets, auto-spin, grass density; collapsible panel so the viewport can go full-bleed.
4. **Stats & fallback**: live FPS / frame time / backend / triangle-object counts; WebGL2 banner when WebGPU is unavailable.
5. **Docs, verification & PR artifacts**: README, typecheck + production build, headless browser verification of a non-black 3D canvas, screenshots and video.

## Stack (with Rationale)

- **Bun**: Runtime, package manager (`minimumReleaseAge = 259200`), and script runner per repo policy.
- **`@null3d/cli create` + Vite + `@null3d/vite-plugin`**: Official null3D project scaffold; the plugin is required for workers, WASM, and shaders.
- **`@null3d/engine` + terrain / water / grass / wind / controls**: Real add-on primitives for the island, ocean, foliage, and orbit camera.
- **React + shadcn/ui (minimal preset)**: Lightweight HUD overlay; the 3D viewport stays the star.
- **Tailwind CSS**: shadcn styling with a compact, collapsible panel.

## Verification & Hook Surface

- **Verification**: `bun run typecheck`, `bun run build`, and headless Chromium of the live scene (software WebGL2/WebGPU flags as needed). Confirm the canvas is a rendered island, not a blank frame. Exercise sliders, presets, HUD collapse, and stats.
- **Git hooks**: None inside `apps/null3d/` so the sub-app stays self-contained.

## Deferred Items

- **Official Island town showcase**: Deferred because the sandbox needs a readable island + HUD, not the full Mediterranean city.
- **Three.js compatibility toggle**: Deferred unless it stays cheap after the core scene runs; grass density already moves FPS.
- **First-person walk**: Deferred; orbit, presets, and a fly toggle cover inspection of the island.
- **Cloudflare Pages preview**: Deferred to repo-level infrastructure outside `apps/null3d/`.
