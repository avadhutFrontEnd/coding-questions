import { useState, useEffect } from "react";

/* ---------- pure helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");

// Date + 12/24h flag -> { h, m, s, period }
const formatTime = (date, is24h) => {
  const h24 = date.getHours();
  const h = is24h ? h24 : h24 % 12 || 12; // 0 -> 12, 13 -> 1
  return {
    h: pad(h),
    m: pad(date.getMinutes()),
    s: pad(date.getSeconds()),
    period: is24h ? "" : h24 < 12 ? "AM" : "PM",
  };
};

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/* ---------- app ---------- */
export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [is24h, setIs24h] = useState(false);

  // Re-arm a timeout aimed at the next whole second, so the display flips
  // exactly on the second and never drifts like a bare setInterval can.
  useEffect(() => {
    let id;
    const tick = () => {
      const d = new Date();
      setNow(d);
      id = setTimeout(tick, 1000 - d.getMilliseconds());
    };
    id = setTimeout(tick, 1000 - new Date().getMilliseconds());
    return () => clearTimeout(id);
  }, []);

  const { h, m, s, period } = formatTime(now, is24h);

  return (
    <>
      <style>{css}</style>
      <main className="page">
        <div className="card">
          <h3>Digital clock</h3>

          <div className="clock" role="timer" aria-label={`${h}:${m}:${s} ${period}`}>
            <span className="digits">{h}</span>
            <span className="colon">:</span>
            <span className="digits">{m}</span>
            <span className="colon">:</span>
            <span className="digits">{s}</span>
            {period && <span className="period">{period}</span>}
          </div>

          <p className="date">{formatDate(now)}</p>

          <div className="controls">
            <button
              className={!is24h ? "primary" : ""}
              onClick={() => setIs24h(false)}
              aria-pressed={!is24h}
            >
              12h
            </button>
            <button
              className={is24h ? "primary" : ""}
              onClick={() => setIs24h(true)}
              aria-pressed={is24h}
            >
              24h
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
    --primary: #4f46e5;
    --primary-hover: #4338ca;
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
    align-items: baseline;
    gap: 4px;
  }

  /* equal-width digits: no jitter */
  .digits {
    font-size: 48px;
    font-variant-numeric: tabular-nums;
  }

  .colon {
    font-size: 40px;
    color: var(--subtle);
  }

  .period {
    margin-left: 8px;
    font-size: 16px;
    color: var(--muted);
  }

  .date {
    margin: 12px 0 20px;
    color: var(--muted);
  }

  .controls {
    display: flex;
    justify-content: center;
    gap: 8px;
  }

  button {
    padding: 6px 20px;
    border: 1px solid var(--input-border);
    border-radius: 6px;
    background: var(--surface);
    font: inherit;
    cursor: pointer;
  }

  button:hover {
    background: var(--hover);
  }

  .primary {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--surface);
  }

  .primary:hover {
    background: var(--primary-hover);
  }
`;