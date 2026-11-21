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

// 60 marks; every 5th one is an hour mark
const MARKS = Array.from({ length: 60 }, (_, i) => ({
  angle: i * 6,
  major: i % 5 === 0,
}));

// Numbers placed on a circle, as % of the face so it scales with the clock
const NUMBER_RADIUS = 36; // % of face size
const NUMBERS = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1;
  const rad = (n * 30 * Math.PI) / 180;
  return {
    n,
    left: 50 + NUMBER_RADIUS * Math.sin(rad),
    top: 50 - NUMBER_RADIUS * Math.cos(rad),
  };
});

/* ---------- one hand ---------- */
// The hand stands up from the centre (12 o'clock) and rotates around its
// bottom edge, so `angle` maps directly onto the clock face.
function Hand({ angle, className }) {
  return (
    <div
      className={`hand ${className}`}
      style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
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
        <div
          className="clock-container"
          role="img"
          aria-label={now.toLocaleTimeString()}
        >
          <div className="clock-face">
            {/* each mark is a half-height arm pivoting on the centre */}
            {MARKS.map(({ angle, major }) => (
              <div
                key={angle}
                className={major ? "mark major" : "mark"}
                style={{ transform: `rotate(${angle}deg)` }}
              />
            ))}

            {NUMBERS.map(({ n, left, top }) => (
              <span
                key={n}
                className="number"
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                {n}
              </span>
            ))}

            <Hand className="hour-hand" angle={hour} />
            <Hand className="minute-hand" angle={min} />
            <Hand className="second-hand" angle={sec} />
            <div className="center-circle" />
          </div>
        </div>
      </main>
    </>
  );
}

/* ---------- minimal CSS ---------- */
const css = `
  :root {
    --bg: #f0f0f0;
    --surface: #fff;
    --face: #f8f8f8;
    --ink: #333;
    --ink-soft: #555;
    --mark-minor: #777;
    --accent: #f00;
    --shadow: rgba(0, 0, 0, 0.2);
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: Arial, sans-serif;
    background-color: var(--bg);
  }

  .page {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .clock-container {
    width: 300px;
    height: 300px;
    padding: 20px;
    background-color: var(--surface);
    border-radius: 50%;
    box-shadow: 0 10px 30px var(--shadow);
  }

  .clock-face {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background-color: var(--face);
    border: 4px solid var(--ink);
  }

  /* arm from top edge to centre, rotated around the centre */
  .mark {
    position: absolute;
    top: 0;
    left: 50%;
    width: 0;
    height: 50%;
    transform-origin: bottom center;
  }

  /* the visible tick sits at the outer end of the arm */
  .mark::before {
    content: "";
    position: absolute;
    top: 6px;
    left: -1px;
    width: 2px;
    height: 6px;
    border-radius: 1px;
    background-color: var(--mark-minor);
  }

  .mark.major::before {
    top: 4px;
    left: -2px;
    width: 4px;
    height: 12px;
    border-radius: 2px;
    background-color: var(--ink);
  }

  .number {
    position: absolute;
    transform: translate(-50%, -50%);
    font-size: 16px;
    font-weight: bold;
    color: var(--ink);
  }

  .hand {
    position: absolute;
    bottom: 50%;
    left: 50%;
    transform-origin: bottom center;
    border-radius: 4px;
  }

  .hour-hand {
    width: 6px;
    height: 30%;
    background-color: var(--ink);
    z-index: 7;
  }

  .minute-hand {
    width: 4px;
    height: 40%;
    background-color: var(--ink-soft);
    z-index: 8;
  }

  .second-hand {
    width: 2px;
    height: 45%;
    background-color: var(--accent);
    z-index: 9;
  }

  .center-circle {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 12px;
    height: 12px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background-color: var(--ink);
    z-index: 10;
  }
`;
