import "./style.css";
import { barecn } from "./barecn/barecn.min.js";
import {
  COLOR_MAP,
  COLOR_OPTIONS,
  NOTE_CATEGORIES,
  formatRelativeTime,
  loadNotes,
  resetNotes,
  saveNotes,
  type Note,
  type NoteCategory,
  type NoteColor,
  type StatusFilter,
} from "./notes";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("Missing #app container");
}

let notes: Note[] = loadNotes();
let statusFilter: StatusFilter = "all";
let categoryFilter: "all" | NoteCategory = "all";
let searchQuery = "";

// Note editor dialog draft state
let editingNoteId: string | null = null;
let draftEmoji = "🚀";
let draftColor: NoteColor = "blue";
let draftCategory: NoteCategory = "Product";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

function getFilteredNotes(): Note[] {
  const q = searchQuery.trim().toLowerCase();
  return notes
    .filter((note) => {
      if (statusFilter === "active" && note.done) return false;
      if (statusFilter === "done" && !note.done) return false;
      if (categoryFilter !== "all" && note.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${note.title} ${note.body} ${note.category} ${note.color} ${note.emoji}`.toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.done !== b.done) return a.done ? 1 : -1;
      return b.updatedAt - a.updatedAt;
    });
}

function renderShell(): void {
  app!.innerHTML = `
    <header class="lab-header" data-bare-scrolling-header data-threshold="16">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="lab-brand-mark" aria-hidden="true">b</span>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h1 class="text-sm sm:text-base font-bold tracking-tight truncate">
                barecn Component Lab
              </h1>
              <span class="bare-badge hidden md:inline-flex" data-color="zinc" data-size="xs">
                zero-react
              </span>
            </div>
            <p class="text-[11px] text-muted-foreground hidden sm:block truncate">
              Native &lt;dialog&gt; &amp; Popover API Notes Board
            </p>
          </div>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            class="btn hidden sm:inline-flex items-center gap-2"
            data-variant="outline"
            data-size="sm"
            data-bare-open="command-palette"
            aria-label="Open command palette"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span class="text-xs text-muted-foreground">Search...</span>
            <kbd class="kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            class="btn sm:hidden"
            data-variant="outline"
            data-size="icon-sm"
            data-bare-open="command-palette"
            aria-label="Open command palette"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>

          <button
            id="mobile-mode-toggle"
            type="button"
            class="btn lab-mobile-pill"
            data-variant="outline"
            data-size="sm"
            data-bare-mobile-toggle
            data-bare-tooltip="Toggle <768px swipe-up bottom sheets on desktop"
            data-mobile-view="keep"
            aria-pressed="false"
          >
            <span id="mobile-toggle-icon" aria-hidden="true">🖥️</span>
            <span id="mobile-toggle-label" class="hidden md:inline">Desktop</span>
          </button>

          <button
            type="button"
            data-bare-theme-switch
            data-variant="slider"
            aria-label="Toggle color theme"
          ></button>

          <button
            id="header-new-note-btn"
            type="button"
            class="btn"
            data-size="sm"
          >
            <span>＋</span>
            <span class="hidden sm:inline">New Note</span>
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <!-- Lab Overview & Interactive Controls Strip -->
      <section class="lab-strip rounded-xl border border-border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span id="lab-mode-chip" class="lab-mode-chip">
              <span class="inline-block size-2 rounded-full bg-emerald-500"></span>
              <span id="lab-mode-text">Desktop Presentation (&ge;768px)</span>
            </span>
            <span class="text-xs text-muted-foreground font-mono">
              <span id="stat-total">0</span> notes ·
              <span id="stat-active">0</span> active ·
              <span id="stat-done">0</span> done
            </span>
          </div>
          <p class="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Every dialog, delete prompt, menu, picker, and segmented filter runs on
            <strong class="text-foreground font-medium">barecn</strong> primitives
            (<code class="text-xs font-mono">&lt;dialog&gt;</code> + Popover API + <code class="text-xs font-mono">data-bare-*</code>)
            with zero React and zero Shadow DOM.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button
            id="preview-mobile-sheet-btn"
            type="button"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            <span>📱</span>
            <span>Preview Sheet</span>
          </button>
          <button
            id="demo-toasts-btn"
            type="button"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            <span>🔔</span>
            <span>Stacked Toasts</span>
          </button>
          <button
            id="reset-demo-btn"
            type="button"
            class="btn"
            data-variant="ghost"
            data-size="sm"
          >
            <span>↺</span>
            <span>Reset</span>
          </button>
        </div>
      </section>

      <!-- Board Filter Toolbar -->
      <section class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <div
            id="status-filter"
            data-bare-segmented-control
            data-mobile-select="true"
            data-title="Filter by Status"
          >
            <button type="button" role="tab" aria-selected="true" data-value="all">
              All
            </button>
            <button type="button" role="tab" aria-selected="false" data-value="active">
              Active
            </button>
            <button type="button" role="tab" aria-selected="false" data-value="done">
              Done
            </button>
          </div>

          <div
            id="category-filter"
            data-bare-select
            data-name="category_filter"
            data-value="all"
            data-searchable="false"
            data-title="Filter Category"
            class="min-w-40"
          >
            <button
              type="button"
              class="bare-select-trigger w-full"
              data-select-trigger
              aria-haspopup="listbox"
              aria-expanded="false"
            ></button>
            <div popover="auto" role="listbox">
              <button type="button" role="option" data-value="all" data-label="All Categories">
                All Categories
              </button>
              ${NOTE_CATEGORIES.map(
                (cat) => `
                  <button type="button" role="option" data-value="${cat}" data-label="${cat}">
                    ${cat}
                  </button>
                `
              ).join("")}
            </div>
          </div>
        </div>

        <div class="w-full md:w-72">
          <div id="notes-search" class="bare-search-bar w-full" data-bare-search-bar>
            <span class="bare-search-bar-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              id="notes-search-input"
              type="text"
              placeholder="Filter notes..."
              aria-label="Filter notes"
            />
          </div>
        </div>
      </section>

      <!-- Notes & Tasks Grid -->
      <section aria-label="Notes and tasks">
        <div
          id="notes-grid"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        ></div>

        <div
          id="empty-state"
          hidden
          class="rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center space-y-3"
        >
          <div class="text-3xl" aria-hidden="true">🗂️</div>
          <div class="space-y-1">
            <h2 class="text-base font-semibold">No notes match this view</h2>
            <p class="text-sm text-muted-foreground">
              Try clearing your filters or create a new note to test the responsive drawer.
            </p>
          </div>
          <div class="flex items-center justify-center gap-2 pt-1">
            <button id="clear-filters-btn" type="button" class="btn" data-variant="outline" data-size="sm">
              Clear Filters
            </button>
            <button id="empty-new-note-btn" type="button" class="btn" data-size="sm">
              ＋ New Note
            </button>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t border-border/80 mt-8">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Built with <strong class="text-foreground">barecn</strong> v1.0.1 · Vite (Vanilla TS) · Tailwind CSS v4 · localStorage persistence
        </span>
        <div class="flex items-center gap-2">
          <span>Shortcut:</span>
          <kbd class="kbd">⌘K</kbd>
          <span>Command Palette</span>
        </div>
      </div>
    </footer>
  `;

  barecn.init(document);
}

function renderStats(): void {
  const total = notes.length;
  const done = notes.filter((n) => n.done).length;
  const active = total - done;

  const totalEl = document.getElementById("stat-total");
  const activeEl = document.getElementById("stat-active");
  const doneEl = document.getElementById("stat-done");
  if (totalEl) totalEl.textContent = String(total);
  if (activeEl) activeEl.textContent = String(active);
  if (doneEl) doneEl.textContent = String(done);
}

function renderNotesGrid(): void {
  const grid = document.getElementById("notes-grid");
  const empty = document.getElementById("empty-state");
  if (!grid || !empty) return;

  const filtered = getFilteredNotes();
  renderStats();

  if (filtered.length === 0) {
    grid.innerHTML = "";
    grid.hidden = true;
    empty.hidden = false;
    return;
  }

  grid.hidden = false;
  empty.hidden = true;

  grid.innerHTML = filtered
    .map((note) => {
      const accent = COLOR_MAP[note.color]?.hex ?? "#2563eb";
      const timeLabel = formatRelativeTime(note.updatedAt);
      const safeTitle = escapeHtml(note.title);
      const safeBody = escapeHtml(note.body || "No additional details.");
      const safeEmoji = escapeHtml(note.emoji || "📝");

      return `
        <article
          class="note-card"
          data-note-id="${escapeHtml(note.id)}"
          data-done="${String(note.done)}"
          style="--note-accent: ${accent}"
        >
          <div class="p-4 flex-1 flex flex-col gap-3">
            <div class="flex items-start justify-between gap-2.5">
              <div class="flex items-start gap-2.5 min-w-0">
                <span class="note-emoji-chip shrink-0" aria-hidden="true">${safeEmoji}</span>
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="bare-badge" data-color="${note.color}" data-size="xs">
                      ${escapeHtml(note.category)}
                    </span>
                    ${
                      note.pinned
                        ? `<span class="bare-badge" data-color="amber" data-appearance="outline" data-size="xs">Pinned</span>`
                        : ""
                    }
                    ${
                      note.done
                        ? `<span class="bare-badge" data-color="emerald" data-appearance="outline" data-size="xs">Done</span>`
                        : ""
                    }
                  </div>
                  <h3 class="note-title text-sm font-semibold leading-snug text-foreground break-words">
                    ${safeTitle}
                  </h3>
                </div>
              </div>

              <div data-bare-dropdown data-align="end" data-title="${safeTitle}">
                <button
                  type="button"
                  class="btn shrink-0"
                  data-variant="ghost"
                  data-size="icon-sm"
                  data-popover-trigger
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Note actions for ${safeTitle}"
                >
                  ⋯
                </button>
                <div popover="auto" role="menu">
                  <div class="bare-menu-label">Note Actions</div>
                  <button type="button" class="bare-menu-item" role="menuitem" data-note-action="edit" data-id="${escapeHtml(note.id)}">
                    <span>Edit note</span>
                  </button>
                  <button type="button" class="bare-menu-item" role="menuitem" data-note-action="toggle-done" data-id="${escapeHtml(note.id)}">
                    <span>${note.done ? "Mark as active" : "Mark as done"}</span>
                  </button>
                  <button type="button" class="bare-menu-item" role="menuitem" data-note-action="toggle-pin" data-id="${escapeHtml(note.id)}">
                    <span>${note.pinned ? "Unpin note" : "Pin to top"}</span>
                  </button>
                  <button type="button" class="bare-menu-item" role="menuitem" data-note-action="duplicate" data-id="${escapeHtml(note.id)}">
                    <span>Duplicate</span>
                  </button>
                  <div class="bare-menu-separator"></div>
                  <button
                    type="button"
                    class="bare-menu-item"
                    role="menuitem"
                    data-variant="destructive"
                    data-note-action="delete"
                    data-id="${escapeHtml(note.id)}"
                  >
                    <span>Delete note...</span>
                  </button>
                </div>
              </div>
            </div>

            <p class="note-body-clamp text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
              ${safeBody}
            </p>
          </div>

          <footer class="px-4 py-2.5 border-t border-border/70 bg-muted/25 flex items-center justify-between gap-2">
            <label class="bare-labeled-control text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                class="input"
                data-note-checkbox="${escapeHtml(note.id)}"
                ${note.done ? "checked" : ""}
              />
              <span>${note.done ? "Completed" : "Mark done"}</span>
            </label>

            <div class="flex items-center gap-1">
              <span class="text-[11px] text-muted-foreground mr-1 hidden sm:inline">
                ${escapeHtml(timeLabel)}
              </span>
              <button
                type="button"
                class="btn"
                data-variant="ghost"
                data-size="xs"
                data-note-action="edit"
                data-id="${escapeHtml(note.id)}"
              >
                Edit
              </button>
              <button
                type="button"
                class="btn text-destructive hover:text-destructive"
                data-variant="ghost"
                data-size="xs"
                data-note-action="delete"
                data-id="${escapeHtml(note.id)}"
              >
                Delete
              </button>
            </div>
          </footer>
        </article>
      `;
    })
    .join("");

  barecn.init(grid);
}

function syncCommandPaletteNotes(): void {
  const list = document.getElementById("command-notes-list");
  const group = document.getElementById("command-notes-group");
  if (!list || !group) return;

  if (notes.length === 0) {
    list.innerHTML = "";
    group.hidden = true;
    return;
  }

  group.hidden = false;
  list.innerHTML = notes
    .map(
      (note) => `
        <button
          type="button"
          class="bare-command-item"
          data-cmd-note-id="${escapeHtml(note.id)}"
          data-keywords="${escapeHtml(`${note.title} ${note.body} ${note.category} ${note.color} ${note.done ? "done completed" : "active open"}`)}"
        >
          <span class="flex items-center gap-2 min-w-0">
            <span aria-hidden="true">${escapeHtml(note.emoji)}</span>
            <span class="truncate">${escapeHtml(note.title)}</span>
          </span>
          <span class="bare-badge shrink-0" data-color="${note.color}" data-size="xs">
            ${escapeHtml(note.category)}
          </span>
        </button>
      `
    )
    .join("");
}

function updateLivePreview(): void {
  const titleInput = document.getElementById("note-title-input") as HTMLInputElement | null;
  const emojiChip = document.getElementById("preview-emoji-chip");
  const titlePreview = document.getElementById("preview-title-text");
  const badge = document.getElementById("preview-category-badge");

  const accentHex = COLOR_MAP[draftColor]?.hex ?? "#2563eb";
  const colorLabel = COLOR_MAP[draftColor]?.label ?? "Blue";

  if (emojiChip) {
    emojiChip.textContent = draftEmoji;
    emojiChip.style.setProperty("--note-accent", accentHex);
  }
  if (titlePreview) {
    const raw = titleInput?.value.trim() || "";
    titlePreview.textContent = raw || "Untitled note";
  }
  if (badge) {
    badge.dataset.color = draftColor;
    badge.textContent = draftCategory;
  }

  const dot = document.getElementById("note-color-dot");
  const name = document.getElementById("note-color-name");
  if (dot) dot.style.background = accentHex;
  if (name) name.textContent = colorLabel;
}

function renderColorSwatches(): void {
  const host = document.getElementById("note-color-swatches");
  if (!host) return;

  host.innerHTML = COLOR_OPTIONS.map(
    (opt) => `
      <button
        type="button"
        class="bare-swatch"
        data-swatch-color="${opt.id}"
        style="background: ${opt.hex}"
        title="${opt.label}"
        aria-label="Color ${opt.label}"
        aria-selected="${String(opt.id === draftColor)}"
      ></button>
    `
  ).join("");
}

function mountEditorPickers(): void {
  const emojiHost = document.getElementById("note-emoji-picker-host");
  if (emojiHost) {
    emojiHost.innerHTML = `
      <div
        id="note-emoji-picker"
        data-bare-emoji-picker
        data-value="${escapeHtml(draftEmoji)}"
        data-label="Choose emoji"
        data-title="Choose Note Emoji"
      ></div>
    `;
    barecn.init(emojiHost);
    const pickerEl = emojiHost.querySelector("#note-emoji-picker");
    pickerEl?.addEventListener("bare:change", (ev) => {
      const detail = (ev as CustomEvent<{ value?: string }>).detail;
      if (detail?.value) {
        draftEmoji = detail.value;
        updateLivePreview();
      }
    });
  }

  const categoryHost = document.getElementById("note-category-select-host");
  if (categoryHost) {
    categoryHost.innerHTML = `
      <div
        id="note-category-select"
        data-bare-select
        data-name="category"
        data-value="${draftCategory}"
        data-searchable="false"
        data-title="Note Category"
      >
        <button
          type="button"
          class="bare-select-trigger w-full"
          data-select-trigger
          aria-haspopup="listbox"
          aria-expanded="false"
        ></button>
        <div popover="auto" role="listbox">
          ${NOTE_CATEGORIES.map(
            (cat) => `
              <button type="button" role="option" data-value="${cat}" data-label="${cat}">
                ${cat}
              </button>
            `
          ).join("")}
        </div>
      </div>
    `;
    barecn.init(categoryHost);
    const selectEl = categoryHost.querySelector("#note-category-select");
    selectEl?.addEventListener("bare:change", (ev) => {
      const detail = (ev as CustomEvent<{ value?: string }>).detail;
      if (detail?.value && NOTE_CATEGORIES.includes(detail.value as NoteCategory)) {
        draftCategory = detail.value as NoteCategory;
        updateLivePreview();
      }
    });
  }

  renderColorSwatches();
  updateLivePreview();
}

function openNoteEditor(note?: Note, opts?: { forceMobile?: boolean }): void {
  editingNoteId = note?.id ?? null;
  draftEmoji = note?.emoji ?? "🚀";
  draftColor = note?.color ?? "blue";
  draftCategory = note?.category ?? "Product";

  const dialogTitle = document.getElementById("note-dialog-title");
  const dialogDesc = document.getElementById("note-dialog-desc");
  const submitBtn = document.getElementById("note-submit-btn");
  const titleInput = document.getElementById("note-title-input") as HTMLInputElement | null;
  const bodyInput = document.getElementById("note-body-input") as HTMLTextAreaElement | null;
  const pinnedSwitch = document.getElementById("note-pinned-switch") as HTMLInputElement | null;
  const doneSwitch = document.getElementById("note-done-switch") as HTMLInputElement | null;

  if (dialogTitle) dialogTitle.textContent = note ? "Edit Note" : "New Note";
  if (dialogDesc) {
    dialogDesc.textContent = opts?.forceMobile || barecn.isMobile()
      ? "Swipe down from the handle or header to dismiss this mobile sheet."
      : "Centered modal on desktop, 1:1 swipe-to-dismiss sheet below 768px.";
  }
  if (submitBtn) submitBtn.textContent = note ? "Save Changes" : "Create Note";
  if (titleInput) titleInput.value = note?.title ?? "";
  if (bodyInput) bodyInput.value = note?.body ?? "";
  if (pinnedSwitch) pinnedSwitch.checked = note?.pinned ?? false;
  if (doneSwitch) doneSwitch.checked = note?.done ?? false;

  mountEditorPickers();
  barecn.open("note-editor-dialog", opts);
  requestAnimationFrame(() => titleInput?.focus());
}

function persistAndRefresh(): void {
  saveNotes(notes);
  renderNotesGrid();
  syncCommandPaletteNotes();
}

function toggleNoteDone(id: string): void {
  const note = notes.find((n) => n.id === id);
  if (!note) return;
  note.done = !note.done;
  note.updatedAt = Date.now();
  persistAndRefresh();

  barecn.toast({
    title: note.done ? "Marked as completed" : "Moved back to active",
    description: `${note.emoji} ${note.title}`,
    category: note.done ? "success" : "info",
    duration: 3200,
  });
}

function toggleNotePin(id: string): void {
  const note = notes.find((n) => n.id === id);
  if (!note) return;
  note.pinned = !note.pinned;
  note.updatedAt = Date.now();
  persistAndRefresh();

  barecn.toast({
    title: note.pinned ? "Note pinned" : "Note unpinned",
    description: `${note.emoji} ${note.title}`,
    category: "info",
    duration: 2800,
  });
}

function duplicateNote(id: string): void {
  const original = notes.find((n) => n.id === id);
  if (!original) return;
  const copy: Note = {
    ...original,
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `${original.title} (Copy)`,
    pinned: false,
    updatedAt: Date.now(),
  };
  notes = [copy, ...notes];
  persistAndRefresh();

  barecn.toast({
    title: "Note duplicated",
    description: `${copy.emoji} ${copy.title}`,
    category: "success",
    duration: 3500,
  });
}

async function handleDeleteNote(id: string): Promise<void> {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return;
  const target = notes[index];

  const confirmed = await barecn.confirmDelete({
    title: "Delete note?",
    itemName: target.title,
    description: `Remove "${target.title}" from your local board? You can still undo right after from the toast.`,
    confirmLabel: "Delete Note",
    cancelLabel: "Cancel",
  });

  if (!confirmed) return;

  notes = notes.filter((n) => n.id !== id);
  persistAndRefresh();

  barecn.toast({
    title: "Note deleted",
    description: `${target.emoji} ${target.title}`,
    category: "warning",
    duration: 6000,
    action: {
      label: "Undo",
      onClick: () => {
        const restored = [...notes];
        restored.splice(Math.min(index, restored.length), 0, target);
        notes = restored;
        persistAndRefresh();
        barecn.toast({
          title: "Note restored",
          description: `${target.emoji} ${target.title}`,
          category: "success",
          duration: 3000,
        });
      },
    },
  });
}

async function handleResetNotes(): Promise<void> {
  const confirmed = await barecn.confirm({
    title: "Reset demo notes?",
    description: "This restores the 6 starter notes and clears any custom edits in localStorage.",
    confirmLabel: "Reset Notes",
    cancelLabel: "Cancel",
    variant: "destructive",
  });

  if (!confirmed) return;
  notes = resetNotes();
  persistAndRefresh();

  barecn.toast({
    title: "Starter notes restored",
    description: "Loaded 6 fresh demo notes into localStorage.",
    category: "info",
    duration: 3500,
  });
}

function triggerStackedToastDemo(): void {
  barecn.toast({
    title: "Synced to localStorage",
    description: "Notes persist locally with zero backend.",
    category: "info",
    duration: 5000,
  });
  setTimeout(() => {
    barecn.toast({
      title: "Mobile sheet ready",
      description: "Resize <768px or toggle Desktop/Sheet in the header.",
      category: "warning",
      duration: 5500,
    });
  }, 220);
  setTimeout(() => {
    barecn.toast({
      title: "Zero-React stack active",
      description: "Hover this toast stack to pause auto-dismiss.",
      category: "success",
      duration: 6000,
      action: {
        label: "New Note",
        onClick: () => openNoteEditor(),
      },
    });
  }, 440);
}

function setStatusFilterProgrammatically(next: StatusFilter): void {
  const tab = document.querySelector<HTMLButtonElement>(
    `#status-filter [role="tab"][data-value="${next}"]`
  );
  if (tab) {
    tab.click();
  } else {
    statusFilter = next;
    renderNotesGrid();
  }
}

function clearAllFilters(): void {
  searchQuery = "";
  const searchInput = document.getElementById("notes-search-input") as HTMLInputElement | null;
  if (searchInput) {
    searchInput.value = "";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  categoryFilter = "all";
  const allCatOpt = document.querySelector<HTMLButtonElement>(
    '#category-filter [role="option"][data-value="all"]'
  );
  if (allCatOpt) {
    allCatOpt.click();
  }

  setStatusFilterProgrammatically("all");
}

function syncMobileModeUI(): void {
  const forced = document.documentElement.dataset.bareForceMobile === "true";
  const mobile = barecn.isMobile();
  const icon = document.getElementById("mobile-toggle-icon");
  const label = document.getElementById("mobile-toggle-label");
  const modeText = document.getElementById("lab-mode-text");

  if (icon) icon.textContent = mobile ? "📱" : "🖥️";
  if (label) label.textContent = forced ? "Mobile Sheet" : mobile ? "Mobile (<768px)" : "Desktop";
  if (modeText) {
    if (forced) {
      modeText.textContent = "Mobile Sheet Preview Active (Forced <768px)";
    } else if (mobile) {
      modeText.textContent = "Responsive Mobile Sheet (<768px Viewport)";
    } else {
      modeText.textContent = "Desktop Presentation (>=768px)";
    }
  }
}

function bindEvents(): void {
  document.getElementById("header-new-note-btn")?.addEventListener("click", () => {
    openNoteEditor();
  });

  document.getElementById("empty-new-note-btn")?.addEventListener("click", () => {
    openNoteEditor();
  });

  document.getElementById("clear-filters-btn")?.addEventListener("click", () => {
    clearAllFilters();
  });

  document.getElementById("preview-mobile-sheet-btn")?.addEventListener("click", () => {
    openNoteEditor(undefined, { forceMobile: true });
  });

  document.getElementById("demo-toasts-btn")?.addEventListener("click", () => {
    triggerStackedToastDemo();
  });

  document.getElementById("reset-demo-btn")?.addEventListener("click", () => {
    void handleResetNotes();
  });

  // Segmented Control status filter
  document.getElementById("status-filter")?.addEventListener("bare:change", (ev) => {
    const value = (ev as CustomEvent<{ value?: string }>).detail?.value;
    if (value === "all" || value === "active" || value === "done") {
      statusFilter = value;
      renderNotesGrid();
    }
  });

  // Responsive Select category filter
  document.getElementById("category-filter")?.addEventListener("bare:change", (ev) => {
    const value = (ev as CustomEvent<{ value?: string }>).detail?.value;
    if (value === "all" || (value && NOTE_CATEGORIES.includes(value as NoteCategory))) {
      categoryFilter = value as "all" | NoteCategory;
      renderNotesGrid();
    }
  });

  // Live search bar
  const searchBar = document.getElementById("notes-search");
  const searchInput = document.getElementById("notes-search-input") as HTMLInputElement | null;
  searchBar?.addEventListener("bare:search", (ev) => {
    searchQuery = (ev as CustomEvent<{ value?: string }>).detail?.value ?? "";
    renderNotesGrid();
  });
  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderNotesGrid();
  });

  // Notes grid delegated interactions (checkbox + edit/delete/dropdown actions)
  document.getElementById("notes-grid")?.addEventListener("change", (ev) => {
    const checkbox = (ev.target as HTMLElement).closest<HTMLInputElement>(
      "input[data-note-checkbox]"
    );
    if (!checkbox) return;
    const id = checkbox.dataset.noteCheckbox;
    if (id) toggleNoteDone(id);
  });

  document.addEventListener("click", (ev) => {
    const actionBtn = (ev.target as HTMLElement).closest<HTMLElement>("[data-note-action]");
    if (!actionBtn) return;
    const action = actionBtn.dataset.noteAction;
    const id = actionBtn.dataset.id;
    if (!action || !id) return;

    barecn.closeClosest(actionBtn);

    if (action === "edit") {
      const note = notes.find((n) => n.id === id);
      if (note) openNoteEditor(note);
    } else if (action === "toggle-done") {
      toggleNoteDone(id);
    } else if (action === "toggle-pin") {
      toggleNotePin(id);
    } else if (action === "duplicate") {
      duplicateNote(id);
    } else if (action === "delete") {
      void handleDeleteNote(id);
    }
  });

  // Editor live preview & swatch picker clicks
  document.getElementById("note-title-input")?.addEventListener("input", updateLivePreview);

  document.addEventListener("click", (ev) => {
    const swatch = (ev.target as HTMLElement).closest<HTMLButtonElement>("[data-swatch-color]");
    if (!swatch) return;
    const color = swatch.dataset.swatchColor as NoteColor | undefined;
    if (!color || !COLOR_MAP[color]) return;
    draftColor = color;
    barecn.closeClosest(swatch);
    renderColorSwatches();
    updateLivePreview();
  });

  // Editor form submission
  document.getElementById("note-editor-form")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const titleInput = document.getElementById("note-title-input") as HTMLInputElement | null;
    const bodyInput = document.getElementById("note-body-input") as HTMLTextAreaElement | null;
    const pinnedSwitch = document.getElementById("note-pinned-switch") as HTMLInputElement | null;
    const doneSwitch = document.getElementById("note-done-switch") as HTMLInputElement | null;

    const title = titleInput?.value.trim() ?? "";
    if (!title) {
      titleInput?.focus();
      return;
    }

    const body = bodyInput?.value.trim() ?? "";
    const pinned = pinnedSwitch?.checked ?? false;
    const done = doneSwitch?.checked ?? false;

    if (editingNoteId) {
      const existing = notes.find((n) => n.id === editingNoteId);
      if (existing) {
        existing.title = title;
        existing.body = body;
        existing.emoji = draftEmoji;
        existing.color = draftColor;
        existing.category = draftCategory;
        existing.pinned = pinned;
        existing.done = done;
        existing.updatedAt = Date.now();
      }
      persistAndRefresh();
      barecn.close("note-editor-dialog");
      barecn.toast({
        title: "Note updated",
        description: `${draftEmoji} ${title}`,
        category: "success",
        duration: 3500,
      });
    } else {
      const created: Note = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        body,
        emoji: draftEmoji,
        color: draftColor,
        category: draftCategory,
        done,
        pinned,
        updatedAt: Date.now(),
      };
      notes = [created, ...notes];
      persistAndRefresh();
      barecn.close("note-editor-dialog");
      barecn.toast({
        title: "Note created",
        description: `${created.emoji} ${created.title}`,
        category: "success",
        duration: 3800,
      });
    }
  });

  // Command Palette actions & note jumps
  document.getElementById("command-palette")?.addEventListener("click", (ev) => {
    const target = (ev.target as HTMLElement).closest<HTMLElement>(".bare-command-item");
    if (!target) return;

    const cmdAction = target.dataset.cmdAction;
    const cmdFilter = target.dataset.cmdFilter as StatusFilter | undefined;
    const cmdNoteId = target.dataset.cmdNoteId;

    barecn.close("command-palette");

    if (cmdAction === "new-note") {
      requestAnimationFrame(() => openNoteEditor());
    } else if (cmdAction === "toggle-theme") {
      barecn.toggleTheme();
    } else if (cmdAction === "toggle-mobile") {
      barecn.toggleForceMobile();
    } else if (cmdAction === "demo-toasts") {
      triggerStackedToastDemo();
    } else if (cmdAction === "reset-notes") {
      requestAnimationFrame(() => void handleResetNotes());
    } else if (cmdFilter) {
      setStatusFilterProgrammatically(cmdFilter);
      barecn.toast({
        title: `Filter: ${cmdFilter.charAt(0).toUpperCase() + cmdFilter.slice(1)}`,
        description: "Updated board view from Command Palette.",
        category: "info",
        duration: 2600,
      });
    } else if (cmdNoteId) {
      const note = notes.find((n) => n.id === cmdNoteId);
      if (note) {
        requestAnimationFrame(() => openNoteEditor(note));
      }
    }
  });

  // Sync mobile mode indicator & toast on toggle
  window.addEventListener("bare:mobile-mode-change", (ev) => {
    const detail = (ev as CustomEvent<{ forceMobile: boolean; isMobile: boolean }>).detail;
    syncMobileModeUI();
    if (detail) {
      barecn.toast({
        title: detail.isMobile ? "Mobile Sheet Mode active" : "Desktop Overlay Mode active",
        description: detail.isMobile
          ? "Dialogs, menus, pickers, and filters now open as swipe-up sheets."
          : "Overlays now render as centered modals and anchored popovers.",
        category: "info",
        duration: 3000,
      });
    }
  });

  // Feedback toast on theme switch
  window.addEventListener("bare:theme-change", (ev) => {
    const mode = (ev as CustomEvent<{ mode: string }>).detail?.mode;
    if (mode) {
      barecn.toast({
        title: mode === "dark" ? "Dark theme enabled" : "Light theme enabled",
        description: "Saved to localStorage('barecn-theme').",
        category: "info",
        duration: 2400,
      });
    }
  });
}

// Boot the app
renderShell();
renderNotesGrid();
syncCommandPaletteNotes();
syncMobileModeUI();
bindEvents();
