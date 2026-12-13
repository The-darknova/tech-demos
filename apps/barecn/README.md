# barecn Component Lab

A self-contained, zero-React **Notes & Tasks Board** demonstrating **[barecn](https://barecn.kitze.io)** ([github.com/kitze/barecn](https://github.com/kitze/barecn), v1.0.1, MIT) with **Vite (Vanilla TypeScript)**, **Tailwind CSS v4**, and **Bun**.

## What is barecn?

`barecn` is a collection of zero-React UI primitives built directly on native Web Platform APIs (`<dialog>`, Popover API, `@starting-style`), Tailwind CSS v4, and `data-bare-*` attributes — with zero Shadow DOM, zero React/Radix/Vaul runtime overhead, and automatic `MutationObserver` hydration. Every responsive primitive switches cleanly from a desktop modal or anchored popover to a 1:1 pointer-tracked swipe-up bottom sheet below `768px`.

## What This Demo Showcases

- **Notes & Tasks Board** seeded with starter notes and persisted in `localStorage` (`barecn-lab-notes-v1`).
- **Responsive Add / Edit Note Dialog** (`dialog[data-bare-responsive-drawer]`): centered modal on desktop (`>=768px`) that morphs into a swipe-to-dismiss bottom sheet on mobile (`<768px`) or when Mobile Sheet Mode is toggled.
- **Promise-Based Delete Confirmation** (`await barecn.confirmDelete(...)`): native responsive destructive confirmation dialog with a post-delete **Undo** toast.
- **`⌘K` / `Ctrl+K` Command Palette** (`dialog[data-bare-command][data-shortcut]`): live search across notes, status filter switching, note creation, theme toggle, and Mobile Sheet toggle.
- **Stacked Toast Notifications** (`barecn.toast(...)`): semantic status icons, hover-to-pause timers, action buttons, and a one-click **Stacked Toasts** demo trigger.
- **Responsive Segmented Control** (`data-bare-segmented-control` with `data-mobile-select="true"`): gliding pill filter for `All` / `Active` / `Done` that collapses to a compact bottom-drawer picker on mobile, paired with a responsive Category Select (`data-bare-select`) and live Search Bar (`data-bare-search-bar`).
- **Emoji & Label Color Pickers**: zero-dependency `data-bare-emoji-picker` for note icons and a responsive Popover API color swatch picker (`.bare-swatch-row` inside `data-bare-popover[data-responsive="true"]`) with live preview.
- **Light / Dark Theme Switch** (`data-bare-theme-switch`): pure-CSS twinkling-stars slider persisted to `localStorage("barecn-theme")` with pre-paint sync.
- **Desktop / Mobile Sheet Preview Toggle** (`data-bare-mobile-toggle`): preview `<768px` swipe-up sheets directly on desktop, plus native automatic switching at `<768px` viewports.

## How to Run

```bash
cd apps/barecn
bun install
bun run dev
```

Other scripts:

```bash
bun run typecheck   # Strict TypeScript check (tsc --noEmit)
bun run build       # Typecheck + production Vite bundle
bun run preview     # Preview production build locally
```

## barecn Integration Notes

- `src/barecn/barecn.min.js` is pulled directly from barecn's official shadcn registry (`https://barecn.kitze.io/r/barecn.json`).
- `src/barecn/barecn.css` is the official MIT stylesheet (`src/kitze-ui.css` from `kitze/barecn` v1.0.1), compiled in a single Tailwind CSS v4 pass via `@tailwindcss/vite` alongside `basecoat-css`.
