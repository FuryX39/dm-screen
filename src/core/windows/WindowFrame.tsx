import { useRef } from "react";
import type { ReactNode } from "react";
import type { WindowState } from "./types";

type WindowFrameProps = {
  window: WindowState;
  isActive: boolean;
  onFocus: () => void;
  onClose: () => void;
  onToggleMinimize: () => void;
  onUpdate: (patch: Partial<Pick<WindowState, "x" | "y" | "width" | "height">>) => void;
  children: ReactNode;
};

type ResizeDirection = "right" | "bottom" | "corner";

export function WindowFrame({
  window: windowState,
  isActive,
  onFocus,
  onClose,
  onToggleMinimize,
  onUpdate,
  children,
}: WindowFrameProps) {
  const dragStartRef = useRef<{ x: number; y: number; left: number; top: number } | null>(
    null,
  );
  const resizeStartRef = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
    direction: ResizeDirection;
  } | null>(null);

  function beginDrag(event: React.PointerEvent) {
    event.preventDefault();
    onFocus();
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: windowState.x,
      top: windowState.y,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!dragStartRef.current) {
        return;
      }
      const dx = moveEvent.clientX - dragStartRef.current.x;
      const dy = moveEvent.clientY - dragStartRef.current.y;
      onUpdate({
        x: Math.max(0, dragStartRef.current.left + dx),
        y: Math.max(50, dragStartRef.current.top + dy),
      });
    };
    const handleUp = () => {
      dragStartRef.current = null;
      globalThis.window.removeEventListener("pointermove", handleMove);
      globalThis.window.removeEventListener("pointerup", handleUp);
    };

    globalThis.window.addEventListener("pointermove", handleMove);
    globalThis.window.addEventListener("pointerup", handleUp);
  }

  function beginResize(event: React.PointerEvent, direction: ResizeDirection) {
    event.preventDefault();
    event.stopPropagation();
    onFocus();
    resizeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      width: windowState.width,
      height: windowState.height,
      direction,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!resizeStartRef.current) {
        return;
      }
      const dx = moveEvent.clientX - resizeStartRef.current.x;
      const dy = moveEvent.clientY - resizeStartRef.current.y;
      const width =
        resizeStartRef.current.direction === "bottom"
          ? resizeStartRef.current.width
          : Math.max(260, resizeStartRef.current.width + dx);
      const height =
        resizeStartRef.current.direction === "right"
          ? resizeStartRef.current.height
          : Math.max(180, resizeStartRef.current.height + dy);

      onUpdate({ width, height });
    };
    const handleUp = () => {
      resizeStartRef.current = null;
      globalThis.window.removeEventListener("pointermove", handleMove);
      globalThis.window.removeEventListener("pointerup", handleUp);
    };
    globalThis.window.addEventListener("pointermove", handleMove);
    globalThis.window.addEventListener("pointerup", handleUp);
  }

  return (
    <section
      className={`windowFrame ${isActive ? "active" : ""}`}
      onPointerDown={onFocus}
      style={{
        left: windowState.x,
        top: windowState.y,
        width: windowState.width,
        height: windowState.isMinimized ? 42 : windowState.height,
        zIndex: windowState.zIndex,
      }}
    >
      <header className="windowHeader" onPointerDown={beginDrag}>
        <span>{windowState.title}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="chromeButton" onClick={onToggleMinimize}>
            {windowState.isMinimized ? "□" : "_"}
          </button>
          <button className="chromeButton close" onClick={onClose}>
            ×
          </button>
        </div>
      </header>

      {!windowState.isMinimized ? <div className="windowBody">{children}</div> : null}

      {!windowState.isMinimized ? (
        <>
          <div
            className="resizeHandle right"
            onPointerDown={(event) => beginResize(event, "right")}
          />
          <div
            className="resizeHandle bottom"
            onPointerDown={(event) => beginResize(event, "bottom")}
          />
          <div
            className="resizeHandle corner"
            onPointerDown={(event) => beginResize(event, "corner")}
          />
        </>
      ) : null}
    </section>
  );
}
