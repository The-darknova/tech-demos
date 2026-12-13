export type NoteCategory = "Product" | "Engineering" | "Design" | "Personal";

export type NoteColor =
  | "blue"
  | "emerald"
  | "amber"
  | "violet"
  | "pink"
  | "cyan"
  | "red"
  | "zinc";

export type StatusFilter = "all" | "active" | "done";

export interface Note {
  id: string;
  title: string;
  body: string;
  emoji: string;
  color: NoteColor;
  category: NoteCategory;
  done: boolean;
  pinned: boolean;
  updatedAt: number;
}

export interface ColorOption {
  id: NoteColor;
  label: string;
  hex: string;
}

export const NOTE_CATEGORIES: NoteCategory[] = [
  "Product",
  "Engineering",
  "Design",
  "Personal",
];

export const COLOR_OPTIONS: ColorOption[] = [
  { id: "blue", label: "Blue", hex: "#2563eb" },
  { id: "violet", label: "Violet", hex: "#7c3aed" },
  { id: "emerald", label: "Emerald", hex: "#059669" },
  { id: "amber", label: "Amber", hex: "#d97706" },
  { id: "pink", label: "Pink", hex: "#db2777" },
  { id: "cyan", label: "Cyan", hex: "#0891b2" },
  { id: "red", label: "Crimson", hex: "#dc2626" },
  { id: "zinc", label: "Slate", hex: "#52525b" },
];

export const COLOR_MAP: Record<NoteColor, ColorOption> = Object.fromEntries(
  COLOR_OPTIONS.map((c) => [c.id, c])
) as Record<NoteColor, ColorOption>;

const STORAGE_KEY = "barecn-lab-notes-v1";

export function createStarterNotes(): Note[] {
  const now = Date.now();
  const hour = 3_600_000;
  return [
    {
      id: "note-responsive-sheet",
      title: "Verify 1:1 swipe-up mobile drawer physics",
      body: "Toggle Mobile Sheet Mode in the header or resize below 768px. Every dialog, picker, menu, and segmented control morphs into a pointer-tracked bottom sheet with zero duplicate markup.",
      emoji: "📱",
      color: "violet",
      category: "Engineering",
      done: false,
      pinned: true,
      updatedAt: now - 18 * 60_000,
    },
    {
      id: "note-cmd-palette",
      title: "Wire ⌘K command palette quick jumps",
      body: "Press ⌘K (or Ctrl+K) anywhere to search notes live, switch status filters, toggle Light/Dark theme, or trigger stacked toasts using native <dialog> top-layer focus.",
      emoji: "⚡",
      color: "amber",
      category: "Product",
      done: false,
      pinned: true,
      updatedAt: now - 2 * hour,
    },
    {
      id: "note-confirm-delete",
      title: "Audit promise-based delete confirmation flow",
      body: "Clicking Delete awaits barecn.confirmDelete() and shows a destructive modal (or mobile sheet). Confirming removes the card and queues a stacked toast with a one-click Undo action.",
      emoji: "🛡️",
      color: "red",
      category: "Engineering",
      done: false,
      pinned: false,
      updatedAt: now - 5 * hour,
    },
    {
      id: "note-theme-tokens",
      title: "Polish light & dark surface contrast tokens",
      body: "Warm alabaster paper in light mode and obsidian slate in dark mode. Synced through localStorage('barecn-theme') via barecn's pure-CSS twinkling-stars switch.",
      emoji: "🎨",
      color: "emerald",
      category: "Design",
      done: true,
      pinned: false,
      updatedAt: now - 9 * hour,
    },
    {
      id: "note-pickers",
      title: "Add zero-dependency emoji & label color pickers",
      body: "Open New Note or Edit on any card to pick an emoji via data-bare-emoji-picker and an accent swatch via barecn's responsive Popover API color picker.",
      emoji: "🚀",
      color: "blue",
      category: "Design",
      done: false,
      pinned: false,
      updatedAt: now - 16 * hour,
    },
    {
      id: "note-zero-react",
      title: "Benchmark bundle size without React or Radix",
      body: "Pure vanilla TypeScript + Tailwind CSS v4 + native <dialog> and Popover API. MutationObserver automatically hydrates dynamically rendered note dropdowns on re-render.",
      emoji: "📦",
      color: "cyan",
      category: "Personal",
      done: true,
      pinned: false,
      updatedAt: now - 26 * hour,
    },
  ];
}

export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createStarterNotes();
      saveNotes(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createStarterNotes();
      saveNotes(seeded);
      return seeded;
    }
    return parsed as Note[];
  } catch {
    return createStarterNotes();
  }
}

export function saveNotes(notes: Note[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function resetNotes(): Note[] {
  const seeded = createStarterNotes();
  saveNotes(seeded);
  return seeded;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}
