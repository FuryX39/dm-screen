import { useMemo, useState } from "react";
import { createId, useDataState } from "../../store/dataState";

export function StatblockWidget() {
  const statblocks = useDataState((state) => state.statblocks);
  const addStatblock = useDataState((state) => state.addStatblock);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(statblocks[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return statblocks.filter(
      (block) =>
        block.name.toLowerCase().includes(q) ||
        block.type.toLowerCase().includes(q) ||
        block.attacks.toLowerCase().includes(q),
    );
  }, [statblocks, query]);

  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0];

  return (
    <div className="widgetRoot">
      <div className="toolbarRow">
        <input
          placeholder="Search statblocks..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          onClick={() => {
            const id = createId("stat");
            addStatblock({
              id,
              name: "New Creature",
              type: "Medium creature",
              hp: "10",
              ac: "10",
              speed: "30 ft",
              abilities: "None",
              attacks: "Basic Attack",
            });
            setSelectedId(id);
          }}
        >
          + Add
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 12 }}>
        <div className="listPanel">
          {filtered.map((item) => (
            <button
              key={item.id}
              className={item.id === selected?.id ? "listItem active" : "listItem"}
              onClick={() => setSelectedId(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>

        {selected ? (
          <div className="cardPanel">
            <h3>{selected.name}</h3>
            <p>
              <strong>Type:</strong> {selected.type}
            </p>
            <p>
              <strong>HP:</strong> {selected.hp} | <strong>AC:</strong> {selected.ac}
            </p>
            <p>
              <strong>Speed:</strong> {selected.speed}
            </p>
            <p>
              <strong>Abilities:</strong> {selected.abilities}
            </p>
            <p>
              <strong>Attacks:</strong> {selected.attacks}
            </p>
          </div>
        ) : (
          <div className="cardPanel">No statblocks found.</div>
        )}
      </div>
    </div>
  );
}
