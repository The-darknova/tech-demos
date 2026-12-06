# tech-demos

A sticky monorepo of small, single-user MVP demos of new libraries and tools.

Each demo is a self-contained app under `apps/<slug>/` and runs with:

```bash
cd apps/<slug>
bun install && bun run dev
```

Demos are picked from X bookmarks. Each one lands as a pull request with a screenshot and a video of the running app.
