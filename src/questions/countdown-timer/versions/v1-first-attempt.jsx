import { useState, useEffect, useRef } from "react";

/* ---------- pure helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");

// 3725 -> { h: 1, m: 2, s: 5 }
const split = (total) => ({
  h: Math.floor(total / 3600),
  m: Math.floor((total % 3600) / 60),
  s: total % 60,
});

const UNITS = [
  { key: "h", label: "Hours" },
  { key: "m", label: "Minutes" },
  { key: "s", label: "Seconds" },
];

/* ---------- app ---------- */
export default function App() {
  const [fields, setFields] = useState({ h: "", m: "", s: "" }); // what the user typed
  const [remaining, setRemaining] = useState(0); // seconds left
  const [status, setStatus] = useState("idle"); // idle | running | paused | done
  const endRef = useRef(0); // wall-clock time (ms) when the countdown hits 0

  const idle = status === "idle";
  const typedTotal =
    (+fields.h || 0) * 3600 + (+fields.m || 0) * 60 + (+fields.s || 0);

  // Tick only while running. Compare against a fixed end time instead of
  // doing `prev - 1` so throttled tabs / slow renders never make it drift.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setStatus("done");
    }, 250);
    return () => clearInterval(id); // runs on pause, reset, finish AND unmount
  }, [status]);

  const handleChange = (key) => (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
    setFields((f) => ({ ...f, [key]: digits }));
  };

  const start = () => {
    if (typedTotal === 0) return;
    setRemaining(typedTotal);
    endRef.current = Date.now() + typedTotal * 1000;
    setStatus("running");
  };

  const pause = () => setStatus("paused");

  const resume = () => {
    endRef.current = Date.now() + remaining * 1000;
    setStatus("running");
  };

  const reset = () => {
    setStatus("idle");
    setRemaining(0);
    setFields({ h: "", m: "", s: "" });
  };

  const shown = idle ? null : split(remaining);

  return (
    <>
      <style>{css}</style>
      <main className="page">
        <div className="card">
          <h3>Countdown timer</h3>

          <div className="clock">
            {UNITS.map(({ key, label }, i) => (
              <div className="unit" key={key}>
                {i > 0 && <span className="colon">:</span>}
                <label>
                  <span className="label">{label}</span>
                  {idle ? (
                    <input
                      inputMode="numeric"
                      placeholder="00"
                      value={fields[key]}
                      onChange={handleChange(key)}
                      onKeyDown={(e) => e.key === "Enter" && start()}
                    />
                  ) : (
                    <span className={`digits ${status}`}>{pad(shown[key])}</span>
                  )}
                </label>
              </div>
            ))}
          </div>

          <p className="status" role="status">
            {status === "done" && "Time's up"}
            {status === "paused" && "Paused"}
          </p>

          <div className="controls">
            {status === "running" ? (
              <button onClick={pause}>Pause</button>
            ) : status === "paused" ? (
              <button className="primary" onClick={resume}>Resume</button>
            ) : status === "idle" ? (
              <button className="primary" onClick={start} disabled={typedTotal === 0}>
                Start
              </button>
            ) : null}
            <button className="danger" onClick={reset} disabled={idle}>
              Reset
            </button>
          </div>
        </div>
      </main>
    </>
  );
}

/* ---------- minimal CSS ---------- */
const css = `
  :root {
    --text: #1f2937;
    --bg: #f3f4f6;
    --surface: #fff;
    --border: #e5e7eb;
    --input-border: #cbd5e1;
    --muted: #64748b;
    --subtle: #94a3b8;
    --hover: #f1f5f9;
    --focus: #6366f1;
    --primary: #4f46e5;
    --primary-hover: #4338ca;
    --danger: #b91c1c;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font: 15px/1.4 system-ui, sans-serif;
    color: var(--text);
    background: var(--bg);
  }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 16px;
  }

  .card {
    width: min(460px, 100%);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 24px;
    text-align: center;
  }

  .card h3 {
    margin: 0 0 20px;
  }

  .clock {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 4px;
  }

  .unit {
    display: flex;
    align-items: flex-end;
    gap: 4px;
  }

  .unit label {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  .label {
    font-size: 12px;
    color: var(--muted);
  }

  .colon {
    font-size: 36px;
    line-height: 56px;
    color: var(--subtle);
  }

  .digits,
  input {
    width: 84px;
    height: 56px;
    font-size: 36px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .digits {
    display: grid;
    place-items: center;
  }

  .digits.paused {
    color: var(--subtle);
  }

  .digits.done {
    color: var(--danger);
  }

  input {
    padding: 0;
    border: 1px solid var(--input-border);
    border-radius: 6px;
    font-family: inherit;
  }

  input:focus {
    outline: 2px solid var(--focus);
    outline-offset: -1px;
  }

  .status {
    min-height: 20px;
    margin: 16px 0 8px;
    color: var(--muted);
  }

  .controls {
    display: flex;
    justify-content: center;
    gap: 8px;
  }

  button {
    padding: 8px 24px;
    border: 1px solid var(--input-border);
    border-radius: 6px;
    background: var(--surface);
    font: inherit;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: var(--hover);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .primary {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--surface);
  }

  .primary:hover:not(:disabled) {
    background: var(--primary-hover);
  }

  .danger {
    color: var(--danger);
  }
`;