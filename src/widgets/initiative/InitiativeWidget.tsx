import { useState } from "react";
import { createId, useDataState } from "../../store/dataState";

export function InitiativeWidget() {
  const entries = useDataState((state) => state.initiative);
  const activeTurnIndex = useDataState((state) => state.activeTurnIndex);
  const addInitiative = useDataState((state) => state.addInitiative);
  const removeInitiative = useDataState((state) => state.removeInitiative);
  const sortInitiative = useDataState((state) => state.sortInitiative);
  const nextTurn = useDataState((state) => state.nextTurn);
  const [name, setName] = useState("");
  const [score, setScore] = useState(10);

  return (
    <div className="widgetRoot">
      <div className="toolbarRow">
        <input
          placeholder="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          type="number"
          style={{ width: 90 }}
          value={score}
          onChange={(event) => setScore(Number(event.target.value) || 0)}
        />
        <button
          onClick={() => {
            if (!name.trim()) {
              return;
            }
            addInitiative({
              id: createId("init"),
              name: name.trim(),
              initiative: score,
            });
            setName("");
          }}
        >
          Add
        </button>
      </div>

      <div className="toolbarRow">
        <button onClick={sortInitiative}>Sort</button>
        <button onClick={nextTurn}>Next turn</button>
        <span>
          Current:{" "}
          <strong>{entries.length > 0 ? entries[activeTurnIndex]?.name : "No entries"}</strong>
        </span>
      </div>

      <div className="listPanel">
        {entries.map((entry, index) => (
          <div
            key={entry.id}
            className={`listItem ${index === activeTurnIndex ? "active" : ""}`}
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <span style={{ flex: 1 }}>
              {entry.name} ({entry.initiative})
            </span>
            <button onClick={() => removeInitiative(entry.id)}>x</button>
          </div>
        ))}
      </div>
    </div>
  );
}
