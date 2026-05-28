import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CharacterSheet = {
  id: string;
  name: string;
  className: string;
  level: number;
  hp: number;
  maxHp: number;
  ac: number;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  notes: string;
};

export type Statblock = {
  id: string;
  name: string;
  type: string;
  hp: string;
  ac: string;
  speed: string;
  abilities: string;
  attacks: string;
};

export type MusicTrack = {
  id: string;
  title: string;
  videoId: string;
  url: string;
};

export type EncyclopediaNote = {
  id: string;
  category: string;
  title: string;
  tags: string[];
  content: string;
};

export type InitiativeEntry = {
  id: string;
  name: string;
  initiative: number;
};

export type DiceLogItem = {
  id: string;
  expression: string;
  result: number;
  details: string;
  createdAt: string;
};

type DataState = {
  characters: CharacterSheet[];
  statblocks: Statblock[];
  musicQueue: MusicTrack[];
  currentTrackId: string | null;
  encyclopedia: EncyclopediaNote[];
  initiative: InitiativeEntry[];
  activeTurnIndex: number;
  diceLog: DiceLogItem[];
  addCharacter: (character: CharacterSheet) => void;
  updateCharacter: (characterId: string, patch: Partial<CharacterSheet>) => void;
  addStatblock: (statblock: Statblock) => void;
  addTrack: (track: MusicTrack) => void;
  removeTrack: (trackId: string) => void;
  moveTrack: (trackId: string, direction: "up" | "down") => void;
  setCurrentTrack: (trackId: string | null) => void;
  addNote: (note: EncyclopediaNote) => void;
  updateNote: (noteId: string, patch: Partial<EncyclopediaNote>) => void;
  removeNote: (noteId: string) => void;
  addInitiative: (entry: InitiativeEntry) => void;
  removeInitiative: (entryId: string) => void;
  sortInitiative: () => void;
  nextTurn: () => void;
  addDiceLog: (item: DiceLogItem) => void;
  clearDiceLog: () => void;
};

const seedCharacter: CharacterSheet = {
  id: "char-1",
  name: "Alyra",
  className: "Wizard",
  level: 5,
  hp: 24,
  maxHp: 24,
  ac: 14,
  stats: { str: 8, dex: 14, con: 13, int: 18, wis: 12, cha: 10 },
  notes: "Arcane Recovery, prepared control spells.",
};

const seedStatblock: Statblock = {
  id: "stat-1",
  name: "Goblin Boss",
  type: "Small humanoid",
  hp: "21 (6d6)",
  ac: "17 (shield, leather armor)",
  speed: "30 ft",
  abilities: "Nimble Escape",
  attacks: "Scimitar +4 (1d6+2), Javelin +4 (1d6+2)",
};

const seedNote: EncyclopediaNote = {
  id: "note-1",
  category: "Locations",
  title: "Whispering Catacombs",
  tags: ["dungeon", "undead", "trap"],
  content:
    "An old burial complex beneath the city. Cold fog, echoing corridors, and hidden pressure plates.",
};

export const useDataState = create<DataState>()(
  persist(
    (set, get) => ({
      characters: [seedCharacter],
      statblocks: [seedStatblock],
      musicQueue: [],
      currentTrackId: null,
      encyclopedia: [seedNote],
      initiative: [],
      activeTurnIndex: 0,
      diceLog: [],
      addCharacter: (character) =>
        set((state) => ({ characters: [...state.characters, character] })),
      updateCharacter: (characterId, patch) =>
        set((state) => ({
          characters: state.characters.map((character) =>
            character.id === characterId ? { ...character, ...patch } : character,
          ),
        })),
      addStatblock: (statblock) =>
        set((state) => ({ statblocks: [...state.statblocks, statblock] })),
      addTrack: (track) =>
        set((state) => {
          const queue = [...state.musicQueue, track];
          return {
            musicQueue: queue,
            currentTrackId: state.currentTrackId ?? track.id,
          };
        }),
      removeTrack: (trackId) =>
        set((state) => {
          const queue = state.musicQueue.filter((track) => track.id !== trackId);
          return {
            musicQueue: queue,
            currentTrackId:
              state.currentTrackId === trackId
                ? queue[0]?.id ?? null
                : state.currentTrackId,
          };
        }),
      moveTrack: (trackId, direction) =>
        set((state) => {
          const queue = [...state.musicQueue];
          const index = queue.findIndex((track) => track.id === trackId);
          if (index === -1) {
            return state;
          }
          const destination = direction === "up" ? index - 1 : index + 1;
          if (destination < 0 || destination >= queue.length) {
            return state;
          }
          [queue[index], queue[destination]] = [queue[destination], queue[index]];
          return { musicQueue: queue };
        }),
      setCurrentTrack: (trackId) => set(() => ({ currentTrackId: trackId })),
      addNote: (note) => set((state) => ({ encyclopedia: [...state.encyclopedia, note] })),
      updateNote: (noteId, patch) =>
        set((state) => ({
          encyclopedia: state.encyclopedia.map((note) =>
            note.id === noteId ? { ...note, ...patch } : note,
          ),
        })),
      removeNote: (noteId) =>
        set((state) => ({
          encyclopedia: state.encyclopedia.filter((note) => note.id !== noteId),
        })),
      addInitiative: (entry) =>
        set((state) => ({ initiative: [...state.initiative, entry] })),
      removeInitiative: (entryId) =>
        set((state) => ({
          initiative: state.initiative.filter((entry) => entry.id !== entryId),
          activeTurnIndex: 0,
        })),
      sortInitiative: () =>
        set((state) => ({
          initiative: [...state.initiative].sort((a, b) => b.initiative - a.initiative),
          activeTurnIndex: 0,
        })),
      nextTurn: () =>
        set((state) => {
          if (state.initiative.length === 0) {
            return state;
          }
          return {
            activeTurnIndex: (state.activeTurnIndex + 1) % state.initiative.length,
          };
        }),
      addDiceLog: (item) =>
        set((state) => ({
          diceLog: [item, ...state.diceLog].slice(0, 100),
        })),
      clearDiceLog: () => set(() => ({ diceLog: [] })),
    }),
    {
      name: "dm-screen-data-state",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        characters: state.characters,
        statblocks: state.statblocks,
        musicQueue: state.musicQueue,
        currentTrackId: state.currentTrackId,
        encyclopedia: state.encyclopedia,
        initiative: state.initiative,
        activeTurnIndex: state.activeTurnIndex,
        diceLog: state.diceLog,
      }),
    },
  ),
);

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
