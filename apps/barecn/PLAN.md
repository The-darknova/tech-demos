# barecn Component Lab — Plan

## Goal

Build a self-contained, zero-React **barecn Component Lab** structured as a crisp, minimalist **Notes & Tasks Board** under `apps/barecn/` that demonstrates barecn's native `<dialog>`, Popover API, and `data-bare-*` primitives adapting seamlessly between desktop overlays and `<768px` swipe-up bottom sheets.

## Single-User MVP + Explicit Outs

### Ships in MVP

- **Notes & Tasks Board** persisted in `localStorage` and seeded with realistic starter notes/tasks (status, category, emoji icon, label color, pinned flag, updated timestamp, reset-to-defaults action).
- **Responsive Add / Edit Note Dialog** (`dialog[data-bare-responsive-drawer]`): centered modal on desktop (`>=768px`) that morphs into a 1:1 pointer-tracked swipe-to-dismiss bottom sheet below `768px` or when Mobile Sheet Mode is toggled.
- **Promise-based Delete Confirmation** (`await barecn.confirmDelete(...)`): native responsive destructive confirmation dialog when deleting a note, plus per-card `data-bare-dropdown` action menu.
- **`⌘K` / `Ctrl+K` Command Palette** (`dialog[data-bare-command][data-shortcut]`): live-filtered spotlight dialog to search and open notes, create a new note, switch status filters, toggle Light/Dark theme, toggle Mobile Sheet Mode, or trigger stacked toasts.
- **Stacked Toast Notifications** (`barecn.toast(...)`): live status-coded toast stack with hover pause and Undo action on note deletion, triggered by create, edit, complete, delete, theme, and lab quick-actions.
- **Responsive Segmented Control** (`data-bare-segmented-control` with `data-mobile-select="true"`): gliding pill filter for `All`, `Active`, and `Done` notes (plus responsive category filter via `data-bare-select`), collapsing into a bottom-drawer picker in mobile mode.
- **Emoji & Color Pickers**: barecn's zero-dependency `data-bare-emoji-picker` for note icon selection paired with a barecn `.bare-swatch-row` / `data-bare-popover` label color picker (`blue`, `emerald`, `amber`, `violet`, `pink`, `cyan`, `red`, `zinc`) with live badge preview.
- **Light / Dark Theme Switch**: barecn's pure-CSS twinkling-stars `data-bare-theme-switch` persisted in `localStorage("barecn-theme")` with a pre-paint dark-mode sync script in `index.html`.
- **Responsive / Mobile Sheet Preview**: sticky header control wired to barecn's `data-bare-mobile-toggle` (`barecn.setForceMobile`) so reviewers can preview `<768px` swipe-up bottom sheets directly on desktop, plus genuine responsive behavior at real `<768px` mobile viewports.

### Explicitly Out of Scope

- Backend API, database, authentication, or multi-user sync (pure client-side `localStorage` only).
- React, Vue, Svelte, or any component runtime framework (zero-React by design).
- Drag-and-drop board reordering or rich Markdown WYSIWYG editing.
- Server-side rendering or Cloudflare Pages deployment configuration.

## Outcome-Oriented Vertical Slices

1. **Scaffold & barecn Core Integration**: Create `apps/barecn/bunfig.toml` (`minimumReleaseAge = 259200`), scaffold Vite vanilla-ts, install Tailwind CSS v4 + `@tailwindcss/vite` + `basecoat-css`, and vendor the official MIT barecn v1.0.1 runtime (`barecn.min.js` from `https://barecn.kitze.io/r/barecn.json`) and stylesheet (`src/kitze-ui.css`) with TypeScript declarations.
2. **Board Shell, Persistence & Segmented Filtering**: Render the minimalist Notes & Tasks Board layout with sticky header (`data-bare-scrolling-header`), Light/Dark `data-bare-theme-switch`, Mobile Sheet preview toggle (`data-bare-mobile-toggle`), `localStorage`-backed starter notes, inline search (`data-bare-search-bar`), and responsive `data-bare-segmented-control` (`All` / `Active` / `Done`) + category `data-bare-select`.
3. **Create / Edit Dialog with Emoji & Color Pickers**: Build the `dialog[data-bare-responsive-drawer]` note composer/editor with barecn `data-bare-emoji-picker`, label color swatch picker, category selector, completion switch, and toast feedback on save.
4. **Card Actions, Promise Delete Confirm & Stacked Toasts**: Add note completion toggling, `data-bare-dropdown` card menus, `await barecn.confirmDelete(...)` destructive confirmation with Undo toast, and a compact lab strip to test stacked toasts and direct mobile-sheet preview.
5. **`⌘K` Command Palette**: Wire `dialog[data-bare-command][data-shortcut]` with dynamically synced note entries (clicking opens the note editor), quick actions (New Note, switch filters, toggle theme, toggle Mobile Sheet Mode, reset demo notes), and full keyboard navigation.
6. **Docs, Verification & Walkthrough Artifacts**: Write `apps/barecn/README.md`, run TypeScript typecheck + production build (`bun run build`), verify all desktop and real `<768px` mobile interactions in headless Chromium with zero console/page errors, and capture screenshots and video for the PR.

## Stack (with Rationale)

- **Bun**: Fast runtime, package manager (with `minimumReleaseAge = 259200` guard), and script runner per repo policy.
- **Vite (`create-vite` `vanilla-ts`)**: Minimal, zero-framework dev server and ES module bundler for strict TypeScript without React.
- **Tailwind CSS v4 + `@tailwindcss/vite` + `basecoat-css`**: Compiles barecn's official stylesheet and app utilities in one clean CSS pipeline with zero Shadow DOM.
- **barecn v1.0.1 (official shadcn registry runtime + MIT CSS)**: Provides the real zero-React UI primitives (`<dialog>`, Popover API, `data-bare-*` auto-hydration, swipe bottom sheets, `barecn.confirmDelete`, `barecn.toast`, `⌘K` command palette, pickers, theme switch).

## Verification & Hook Surface

- **Verification**: `bun run typecheck` (`tsc --noEmit`), `bun run build` (`vite build`), and automated + visual verification in headless Chromium at both desktop (`1440×900`) and real mobile (`390×844`) viewports checking zero console/page errors and every interactive primitive.
- **Git hooks**: None added inside `apps/barecn/` to keep the sub-app self-contained and avoid touching root repo configuration.

## Deferred Items

- **Full 30-component barecn kitchen-sink catalog**: Deferred because showcasing the core primitives inside a cohesive, practical Notes & Tasks app communicates barecn's real-world ergonomics far better than isolated toy boxes.
- **Import/Export JSON & keyboard shortcut customization**: Deferred because `localStorage` persistence + Reset Demo Notes already covers single-user exploration cleanly.
- **Cloudflare Pages preview deployment workflow**: Deferred to repo-level infrastructure work outside `apps/barecn/`.
