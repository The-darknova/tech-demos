export type BarecnDialogSize = "sm" | "md" | "lg";
export type BarecnToastCategory = "info" | "success" | "warning" | "error";
export type BarecnThemeMode = "light" | "dark";

export interface BarecnDialogOptions {
  title?: string;
  description?: string;
  html?: string;
  content?: string | Node;
  footer?: string | Node;
  size?: BarecnDialogSize;
  mobileView?: "bottom-drawer" | "keep";
  forceMobile?: boolean;
  menuMode?: boolean;
  onMount?: (
    body: HTMLDivElement,
    ctrl: { open: (opts?: { forceMobile?: boolean }) => void; close: () => void; toggle: (opts?: { forceMobile?: boolean }) => void },
    dialog: HTMLDialogElement
  ) => void;
  onClose?: (body: HTMLDivElement, dialog: HTMLDialogElement) => void;
}

export interface BarecnConfirmOptions {
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  confirmationText?: string;
}

export interface BarecnConfirmDeleteOptions {
  title?: string;
  itemName?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmationText?: string;
}

export interface BarecnToastOptions {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
  category?: BarecnToastCategory;
  duration?: number;
  action?: {
    label: string;
    onClick?: () => void;
  };
}

export interface BarecnAPI {
  init: (root?: ParentNode | Document) => void;
  isMobile: () => boolean;
  setForceMobile: (on: boolean) => void;
  toggleForceMobile: () => void;
  dialog: (opts?: BarecnDialogOptions) => {
    dialog: HTMLDialogElement;
    body: HTMLDivElement;
    close: () => void;
  };
  alert: (opts?: { title?: string; description?: string; okLabel?: string }) => Promise<boolean>;
  confirm: (opts?: BarecnConfirmOptions) => Promise<boolean>;
  confirmDelete: (opts?: BarecnConfirmDeleteOptions) => Promise<boolean>;
  toast: (opts?: BarecnToastOptions) => () => void;
  setTheme: (mode: BarecnThemeMode) => void;
  toggleTheme: () => void;
  open: (target: string | Element, opts?: { forceMobile?: boolean }) => void;
  close: (target: string | Element) => void;
  toggle: (target: string | Element, opts?: { forceMobile?: boolean }) => void;
  closeClosest: (el: Element | null) => void;
}

export declare const barecn: BarecnAPI;
export declare const init: BarecnAPI["init"];
export declare const isMobile: BarecnAPI["isMobile"];
export declare const setForceMobile: BarecnAPI["setForceMobile"];
export declare const toggleForceMobile: BarecnAPI["toggleForceMobile"];
export declare const openDialog: BarecnAPI["dialog"];
export declare const kitzeAlert: BarecnAPI["alert"];
export declare const kitzeConfirm: BarecnAPI["confirm"];
export declare const kitzeConfirmDelete: BarecnAPI["confirmDelete"];
export declare const kitzeToast: BarecnAPI["toast"];
export declare const setTheme: BarecnAPI["setTheme"];
export declare const toggleTheme: BarecnAPI["toggleTheme"];
export declare const openKitze: BarecnAPI["open"];
export declare const closeKitze: BarecnAPI["close"];
export declare const toggleKitze: BarecnAPI["toggle"];
export declare const closeClosest: BarecnAPI["closeClosest"];

declare global {
  interface Window {
    barecn: BarecnAPI;
    kitzeUI: BarecnAPI;
  }
}
