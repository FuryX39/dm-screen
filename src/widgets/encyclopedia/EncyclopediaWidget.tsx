import { useMemo, useState } from "react";
import { createId, useDataState } from "../../store/dataState";

export function EncyclopediaWidget() {
  const notes = useDataState((state) => state.encyclopedia);
  const addNote = useDataState((state) => state.addNote);
  const updateNote = useDataState((state) => state.updateNote);
  const removeNote = useDataState((state) => state.removeNote);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return notes.filter((note) =>
      `${note.title} ${note.category} ${note.tags.join(" ")} ${note.content}`
        .toLowerCase()
        .includes(q),
    );
  }, [notes, query]);

  const selected = filtered.find((note) => note.id === selectedId) ?? filtered[0];

  return (
    <div className="widgetRoot">
      <div className="toolbarRow">
        <input
          placeholder="Search notes..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          onClick={() => {
            const id = createId("note");
            addNote({
              id,
              category: "General",
              title: "New Note",
              tags: [],
              content: "",
            });
            setSelectedId(id);
          }}
        >
          + Add
        </button>
        {selected ? (
          <button onClick={() => removeNote(selected.id)} style={{ color: "#ff8b8b" }}>
            Delete
          </button>
        ) : null}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "190px 1fr", gap: 12 }}>
        <div className="listPanel">
          {filtered.map((note) => (
            <button
              key={note.id}
              className={note.id === selected?.id ? "listItem active" : "listItem"}
              onClick={() => setSelectedId(note.id)}
            >
              {note.title}
            </button>
          ))}
        </div>
        {selected ? (
          <div className="fieldGrid">
            <label>
              Title
              <input
                value={selected.title}
                onChange={(event) =>
                  updateNote(selected.id, { title: event.target.value })
                }
              />
            </label>
            <label>
              Category
              <input
                value={selected.category}
                onChange={(event) =>
                  updateNote(selected.id, { category: event.target.value })
                }
              />
            </label>
            <label>
              Tags (comma separated)
              <input
                value={selected.tags.join(", ")}
                onChange={(event) =>
                  updateNote(selected.id, {
                    tags: event.target.value
                      .split(",")
                      .map((entry) => entry.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
            <label>
              Content
              <textarea
                rows={9}
                value={selected.content}
                onChange={(event) =>
                  updateNote(selected.id, { content: event.target.value })
                }
              />
            </label>
          </div>
        ) : (
          <div className="cardPanel">No notes found.</div>
        )}
      </div>
    </div>
  );
}
