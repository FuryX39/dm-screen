import { useMemo } from "react";
import { useUIState } from "../../store/uiState";
import { widgetByKind } from "./widgetRegistry";
import { WindowFrame } from "./WindowFrame";
import "./windows.css";

export function WindowManager() {
  const windows = useUIState((state) => state.windows);
  const activeWindowId = useUIState((state) => state.activeWindowId);
  const closeWindow = useUIState((state) => state.closeWindow);
  const focusWindow = useUIState((state) => state.focusWindow);
  const updateWindow = useUIState((state) => state.updateWindow);
  const toggleMinimize = useUIState((state) => state.toggleMinimize);

  const opened = useMemo(
    () =>
      Object.values(windows)
        .filter((window) => window.isOpen)
        .sort((a, b) => a.zIndex - b.zIndex),
    [windows],
  );

  return (
    <>
      {opened.map((window) => {
        const definition = widgetByKind[window.kind];
        if (!definition) {
          return null;
        }

        return (
          <WindowFrame
            key={window.id}
            window={window}
            isActive={activeWindowId === window.id}
            onFocus={() => focusWindow(window.id)}
            onClose={() => closeWindow(window.id)}
            onToggleMinimize={() => toggleMinimize(window.id)}
            onUpdate={(patch) => updateWindow(window.id, patch)}
          >
            {definition.render()}
          </WindowFrame>
        );
      })}
    </>
  );
}
