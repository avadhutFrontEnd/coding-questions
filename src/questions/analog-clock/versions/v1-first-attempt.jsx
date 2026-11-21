import { useState, useEffect } from "react";

/* ---------- pure helpers ---------- */
// Date -> rotation (degrees) of each hand. 12 o'clock = 0deg, clockwise.
const getAngles = (date) => {
  const s = date.getSeconds();
  const m = date.getMinutes();
  const h = date.getHours() % 12;
  return {
    sec: s * 6, // 360 / 60
    min: m * 6 + s * 0.1, // creeps forward as seconds pass
    hour: h * 30 + m * 0.5, // 360 / 12, creeps forward as minutes pass
  };
};

// 60 tick marks; every 5th one is a "major" hour mark
const TICKS = Array.from({ length: 60 }, (_, i) => ({
  angle: i * 6,
  major: i % 5 === 0,
}));

const NUMBERS = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1;
  const rad = (n * 30 * Math.PI) / 180;
  // polar -> cartesian, centred on (100, 100), radius 70
  return { n, x: 100 + 70 * Math.sin(rad), y: 100 - 70 * Math.cos(rad) };
});

/* ---------- one hand ---------- */
function Hand({ angle, length, className }) {
  return (
    <line
      className={className}
      x1="100"
      y1="100"
      x2="100"
      y2={100 - length}
      transform={`rotate(${angle} 100 100)`}
    />
  );
}

/* ---------- app ---------- */
export default function App() {
  const [now, setNow] = useState(() => new Date());

  // Aim each tick at the next whole second so the hand never drifts.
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

  const { sec, min, hour } = getAngles(now);

  return (
    <>
      <style>{css}</style>
      <main className="page">
        <div className="card">
          <h3>Analog clock</h3>

          <svg
            viewBox="0 0 200 200"
            role="img"
            aria-label={now.toLocaleTimeString()}
          >
            <circle className="face" cx="100" cy="100" r="96" />

            {TICKS.map(({ angle, major }) => (
              <line
                key={angle}
                className={major ? "tick major" : "tick"}
                x1="100"
                y1="6"
                x2="100"
                y2={major ? 15 : 11}
                transform={`rotate(${angle} 100 100)`}
              />
            ))}

            {NUMBERS.map(({ n, x, y }) => (
              <text key={n} className="num" x={x} y={y}>
                {n}
              </text>
            ))}

            <Hand className="hand hour" angle={hour} length={46} />
            <Hand className="hand min" angle={min} length={68} />
            <Hand className="hand sec" angle={sec} length={78} />
            <circle className="pin" cx="100" cy="100" r="4" />
          </svg>

          <p className="date">{now.toLocaleTimeString()}</p>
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
    --primary: #4f46e5;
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
    width: min(420px, 100%);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 24px;
    text-align: center;
  }

  .card h3 {
    margin: 0 0 16px;
  }

  .date {
    margin: 12px 0 0;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }

  svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .face {
    fill: var(--surface);
    stroke: var(--input-border);
    stroke-width: 2;
  }

  .tick {
    stroke: var(--subtle);
    stroke-width: 1;
  }

  .tick.major {
    stroke: var(--text);
    stroke-width: 2;
  }

  .num {
    font-size: 12px;
    fill: var(--text);
    text-anchor: middle;
    dominant-baseline: central;
  }

  .hand {
    stroke-linecap: round;
  }

  .hour {
    stroke: var(--text);
    stroke-width: 4;
  }

  .min {
    stroke: var(--text);
    stroke-width: 2.5;
  }

  .sec {
    stroke: var(--primary);
    stroke-width: 1.2;
  }

  .pin {
    fill: var(--primary);
  }
`;