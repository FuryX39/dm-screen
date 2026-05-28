import type { ReactNode } from "react";

export type WidgetKind =
  | "characters"
  | "statblocks"
  | "music"
  | "encyclopedia"
  | "initiative"
  | "dice";

export type WidgetDefinition = {
  id: WidgetKind;
  title: string;
  defaultWindow: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  render: () => ReactNode;
};

export type WindowState = {
  id: string;
  kind: WidgetKind;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isOpen: boolean;
};
