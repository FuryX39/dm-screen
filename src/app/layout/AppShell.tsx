import { useEffect, useMemo, useState } from "react";
import { WindowManager } from "../../core/windows/WindowManager";
import { widgetRegistry } from "../../core/windows/widgetRegistry";
import type { WidgetKind } from "../../core/windows/types";
import { useUIState } from "../../store/uiState";
import "./AppShell.css";

export function AppShell() {
  const openWindow = useUIState((state) => state.openWindow);
  const windows = useUIState((state) => state.windows);
  const closeActiveWindow = useUIState((state) => state.closeActiveWindow);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [launcherFilter, setLauncherFilter] = useState("");

  const openedKinds = useMemo(
    () =>
      new Set(
        Object.values(windows)
          .filter((window) => window.isOpen)
          .map((window) => window.kind),
      ),
    [windows],
  );

  function openByKind(kind: WidgetKind) {
    const definition = widgetRegistry.find((widget) => widget.id === kind);
    if (!definition) {
      return;
    }
    openWindow({
      id: kind,
      kind,
      title: definition.title,
      ...definition.defaultWindow,
      isMinimized: false,
    });
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsLauncherOpen((value) => !value);
      }
      if (event.key === "Escape") {
        if (isLauncherOpen) {
          setIsLauncherOpen(false);
          return;
        }
        closeActiveWindow();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLauncherOpen, closeActiveWindow]);

  const filteredWidgets = widgetRegistry.filter((widget) =>
    widget.title.toLowerCase().includes(launcherFilter.toLowerCase()),
  );

  return (
    <div className="appShell">
      <header className="topBar">
        <div className="leftGroup">
          <strong>DM Screen</strong>
          <span className="hint">Ctrl+K: open widgets, Esc: close active</span>
        </div>
        <div className="widgetButtons">
          {widgetRegistry.map((widget) => (
            <button
              key={widget.id}
              onClick={() => openByKind(widget.id)}
              className={openedKinds.has(widget.id) ? "opened" : ""}
            >
              {widget.title}
            </button>
          ))}
        </div>
      </header>

      {isLauncherOpen ? (
        <section className="launcherPanel">
          <input
            autoFocus
            placeholder="Find widget..."
            value={launcherFilter}
            onChange={(event) => setLauncherFilter(event.target.value)}
          />
          <div className="launcherList">
            {filteredWidgets.map((widget) => (
              <button
                key={widget.id}
                onClick={() => {
                  openByKind(widget.id);
                  setIsLauncherOpen(false);
                  setLauncherFilter("");
                }}
              >
                {widget.title}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <WindowManager />
    </div>
  );
}
