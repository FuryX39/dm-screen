import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { WidgetKind, WindowState } from "../core/windows/types";

type UIState = {
  windows: Record<string, WindowState>;
  activeWindowId: string | null;
  topZIndex: number;
  openWindow: (window: Omit<WindowState, "zIndex" | "isOpen">) => void;
  closeWindow: (windowId: string) => void;
  focusWindow: (windowId: string) => void;
  updateWindow: (
    windowId: string,
    patch: Partial<Pick<WindowState, "x" | "y" | "width" | "height">>,
  ) => void;
  toggleMinimize: (windowId: string) => void;
  closeActiveWindow: () => void;
  openedKinds: () => WidgetKind[];
};

export const useUIState = create<UIState>()(
  persist(
    (set, get) => ({
      windows: {},
      activeWindowId: null,
      topZIndex: 20,
      openWindow: (window) =>
        set((state) => {
          const existing = state.windows[window.id];
          const nextZ = state.topZIndex + 1;
          if (existing) {
            return {
              windows: {
                ...state.windows,
                [window.id]: {
                  ...existing,
                  isOpen: true,
                  isMinimized: false,
                  zIndex: nextZ,
                },
              },
              topZIndex: nextZ,
              activeWindowId: window.id,
            };
          }

          return {
            windows: {
              ...state.windows,
              [window.id]: {
                ...window,
                zIndex: nextZ,
                isOpen: true,
              },
            },
            topZIndex: nextZ,
            activeWindowId: window.id,
          };
        }),
      closeWindow: (windowId) =>
        set((state) => {
          const target = state.windows[windowId];
          if (!target) {
            return state;
          }
          return {
            windows: {
              ...state.windows,
              [windowId]: {
                ...target,
                isOpen: false,
              },
            },
            activeWindowId:
              state.activeWindowId === windowId ? null : state.activeWindowId,
          };
        }),
      focusWindow: (windowId) =>
        set((state) => {
          const target = state.windows[windowId];
          if (!target || !target.isOpen) {
            return state;
          }
          const nextZ = state.topZIndex + 1;
          return {
            windows: {
              ...state.windows,
              [windowId]: {
                ...target,
                zIndex: nextZ,
                isMinimized: false,
              },
            },
            topZIndex: nextZ,
            activeWindowId: windowId,
          };
        }),
      updateWindow: (windowId, patch) =>
        set((state) => {
          const target = state.windows[windowId];
          if (!target) {
            return state;
          }
          return {
            windows: {
              ...state.windows,
              [windowId]: {
                ...target,
                ...patch,
              },
            },
          };
        }),
      toggleMinimize: (windowId) =>
        set((state) => {
          const target = state.windows[windowId];
          if (!target) {
            return state;
          }
          return {
            windows: {
              ...state.windows,
              [windowId]: {
                ...target,
                isMinimized: !target.isMinimized,
              },
            },
            activeWindowId: target.isMinimized ? windowId : state.activeWindowId,
          };
        }),
      closeActiveWindow: () => {
        const current = get().activeWindowId;
        if (current) {
          get().closeWindow(current);
        }
      },
      openedKinds: () =>
        Object.values(get().windows)
          .filter((window) => window.isOpen)
          .map((window) => window.kind),
    }),
    {
      name: "dm-screen-ui-state",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        windows: state.windows,
        topZIndex: state.topZIndex,
      }),
    },
  ),
);
