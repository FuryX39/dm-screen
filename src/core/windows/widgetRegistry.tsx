import type { WidgetDefinition } from "./types";
import { CharacterWidget } from "../../widgets/characters/CharacterWidget";
import { StatblockWidget } from "../../widgets/statblocks/StatblockWidget";
import { MusicWidget } from "../../widgets/music/MusicWidget";
import { EncyclopediaWidget } from "../../widgets/encyclopedia/EncyclopediaWidget";
import { InitiativeWidget } from "../../widgets/initiative/InitiativeWidget";
import { DiceWidget } from "../../widgets/dice/DiceWidget";

export const widgetRegistry: WidgetDefinition[] = [
  {
    id: "characters",
    title: "Characters",
    defaultWindow: { x: 30, y: 90, width: 440, height: 500 },
    render: () => <CharacterWidget />,
  },
  {
    id: "statblocks",
    title: "Statblocks",
    defaultWindow: { x: 500, y: 90, width: 420, height: 430 },
    render: () => <StatblockWidget />,
  },
  {
    id: "music",
    title: "Music",
    defaultWindow: { x: 200, y: 120, width: 540, height: 510 },
    render: () => <MusicWidget />,
  },
  {
    id: "encyclopedia",
    title: "Encyclopedia",
    defaultWindow: { x: 110, y: 80, width: 600, height: 540 },
    render: () => <EncyclopediaWidget />,
  },
  {
    id: "initiative",
    title: "Initiative",
    defaultWindow: { x: 760, y: 110, width: 340, height: 400 },
    render: () => <InitiativeWidget />,
  },
  {
    id: "dice",
    title: "Dice & Log",
    defaultWindow: { x: 880, y: 100, width: 320, height: 420 },
    render: () => <DiceWidget />,
  },
];

export const widgetByKind = Object.fromEntries(
  widgetRegistry.map((widget) => [widget.id, widget]),
) as Record<(typeof widgetRegistry)[number]["id"], WidgetDefinition>;
