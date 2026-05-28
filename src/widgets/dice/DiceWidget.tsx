import { useState } from "react";
import { createId, useDataState } from "../../store/dataState";

function rollExpression(expression: string): { total: number; details: string } | null {
  const input = expression.trim().toLowerCase();
  const match = input.match(/^(\d*)d(\d+)([+-]\d+)?$/);
  if (!match) {
    return null;
  }
  const count = Number(match[1] || 1);
  const faces = Number(match[2]);
  const modifier = Number(match[3] || 0);
  if (count < 1 || count > 30 || faces < 2 || faces > 1000) {
    return null;
  }

  const rolls = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * faces));
  const sum = rolls.reduce((acc, value) => acc + value, 0);
  return {
    total: sum + modifier,
    details: `${rolls.join(" + ")}${modifier ? ` ${modifier > 0 ? "+" : "-"} ${Math.abs(modifier)}` : ""}`,
  };
}

const quickDice = ["d4", "d6", "d8", "d10", "d12", "d20"];

export function DiceWidget() {
  const log = useDataState((state) => state.diceLog);
  const addDiceLog = useDataState((state) => state.addDiceLog);
  const clearDiceLog = useDataState((state) => state.clearDiceLog);
  const [expression, setExpression] = useState("1d20");
  const [error, setError] = useState("");

  function submitRoll(value: string) {
    const result = rollExpression(value);
    if (!result) {
      setError("Use format XdY+Z (example: 2d6+3).");
      return;
    }
    setError("");
    addDiceLog({
      id: createId("roll"),
      expression: value,
      result: result.total,
      details: result.details,
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <div className="widgetRoot">
      <div className="toolbarRow" style={{ flexWrap: "wrap" }}>
        {quickDice.map((dice) => (
          <button key={dice} onClick={() => submitRoll(`1${dice}`)}>
            {dice.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="toolbarRow">
        <input
          placeholder="XdY+Z"
          value={expression}
          onChange={(event) => setExpression(event.target.value)}
        />
        <button onClick={() => submitRoll(expression)}>Roll</button>
        <button onClick={clearDiceLog}>Clear log</button>
      </div>

      {error ? <div style={{ color: "#ff8b8b" }}>{error}</div> : null}

      <div className="listPanel">
        {log.map((item) => (
          <div key={item.id} className="cardPanel" style={{ marginBottom: 8 }}>
            <div>
              <strong>{item.expression}</strong> = <strong>{item.result}</strong>
            </div>
            <div style={{ opacity: 0.8 }}>{item.details}</div>
            <div style={{ opacity: 0.65, fontSize: 12 }}>
              {new Date(item.createdAt).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
