import { useMemo, useState } from "react";
import { createId, useDataState } from "../../store/dataState";

export function CharacterWidget() {
  const characters = useDataState((state) => state.characters);
  const addCharacter = useDataState((state) => state.addCharacter);
  const updateCharacter = useDataState((state) => state.updateCharacter);
  const [selectedId, setSelectedId] = useState<string | null>(characters[0]?.id ?? null);

  const selected = useMemo(
    () => characters.find((character) => character.id === selectedId) ?? characters[0],
    [characters, selectedId],
  );

  function handleCreate() {
    const id = createId("char");
    addCharacter({
      id,
      name: "New Hero",
      className: "Class",
      level: 1,
      hp: 10,
      maxHp: 10,
      ac: 10,
      stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      notes: "",
    });
    setSelectedId(id);
  }

  if (!selected) {
    return (
      <div>
        <button onClick={handleCreate}>Create character</button>
      </div>
    );
  }

  return (
    <div className="widgetRoot">
      <div className="toolbarRow">
        <select
          value={selected.id}
          onChange={(event) => setSelectedId(event.target.value)}
          style={{ flex: 1 }}
        >
          {characters.map((character) => (
            <option key={character.id} value={character.id}>
              {character.name}
            </option>
          ))}
        </select>
        <button onClick={handleCreate}>+ New</button>
      </div>

      <div className="fieldGrid twoColumns">
        <label>
          Name
          <input
            value={selected.name}
            onChange={(event) =>
              updateCharacter(selected.id, { name: event.target.value })
            }
          />
        </label>
        <label>
          Class
          <input
            value={selected.className}
            onChange={(event) =>
              updateCharacter(selected.id, { className: event.target.value })
            }
          />
        </label>
        <label>
          Level
          <input
            type="number"
            value={selected.level}
            onChange={(event) =>
              updateCharacter(selected.id, { level: Number(event.target.value) || 1 })
            }
          />
        </label>
        <label>
          AC
          <input
            type="number"
            value={selected.ac}
            onChange={(event) =>
              updateCharacter(selected.id, { ac: Number(event.target.value) || 0 })
            }
          />
        </label>
        <label>
          HP
          <input
            type="number"
            value={selected.hp}
            onChange={(event) =>
              updateCharacter(selected.id, { hp: Number(event.target.value) || 0 })
            }
          />
        </label>
        <label>
          Max HP
          <input
            type="number"
            value={selected.maxHp}
            onChange={(event) =>
              updateCharacter(selected.id, { maxHp: Number(event.target.value) || 0 })
            }
          />
        </label>
      </div>

      <div className="fieldGrid twoColumns">
        {(["str", "dex", "con", "int", "wis", "cha"] as const).map((stat) => (
          <label key={stat}>
            {stat.toUpperCase()}
            <input
              type="number"
              value={selected.stats[stat]}
              onChange={(event) =>
                updateCharacter(selected.id, {
                  stats: {
                    ...selected.stats,
                    [stat]: Number(event.target.value) || 0,
                  },
                })
              }
            />
          </label>
        ))}
      </div>

      <label>
        Notes
        <textarea
          rows={6}
          value={selected.notes}
          onChange={(event) =>
            updateCharacter(selected.id, { notes: event.target.value })
          }
        />
      </label>
    </div>
  );
}
