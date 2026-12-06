# Agent rules for tech-demos

These rules apply to coding agents working in this repository.

## Scope

- Only add or change files under `apps/<kebab-slug>/` for the assigned demo.
- Never touch other apps, `skills/`, `tracking/`, or root files unless the task says so explicitly.
- Never create new repositories.

## Planning

- Before coding, plan with `skills/project-planning/SKILL.md` and write `apps/<slug>/PLAN.md`.

## Runtime and scaffolding

- Use Bun as the runtime, package manager, and script runner.
- Every app has its own `bunfig.toml` with the following before any install:

  ```toml
  [install]
  minimumReleaseAge = 259200
  ```

- Start from an official scaffold via `bunx create-*`.
- Use shadcn/ui with a minimal preset for UI.

## App shape

- The app must be self-contained (`bun install && bun run dev` inside `apps/<slug>/`).
- Each app has its own README covering how to run it and what it demos.

## Pull requests

- Open exactly one PR per demo.
- The PR MUST include at least one screenshot AND at least one video of the running app. This is not optional.

## Planned later

- Cloudflare Pages preview deploys from one Pages project (path per app), using repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
