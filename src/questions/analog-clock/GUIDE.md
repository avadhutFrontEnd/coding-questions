# Building the Analog Clock, Step by Step

This guide rebuilds [versions/v2-analog-clock-2.jsx](versions/v2-analog-clock-2.jsx) from an empty file.
Each step adds one small thing. It explains what each line does and why it is needed.

Almost every part of the clock relies on just **three CSS ideas**:

1. **`position: relative` on a parent + `position: absolute` on children.** This lets you place children with exact coordinates inside the parent.
2. **`translate(-50%, -50%)`.** This centres an element on a point instead of hanging it from its top-left corner.
3. **`transform-origin` + `rotate()`.** This spins an element around a pivot point you choose.

Once these three make sense, the rest is details.

---

## Step 0: The coordinate system

Before writing code, keep this picture in mind. CSS coordinates start at the **top-left** corner. **x grows to the right** and **y grows downward**. (In maths class, y grows upward. That difference matters in Step 9.)

```
(0,0) ─────────────► x
  │        12
  │    9   ●   3      ● = centre = (50%, 50%)
  │        6
  ▼
  y
```

CSS `rotate()` measures angles **clockwise**, which is exactly how a clock moves. If a hand starts pointing at 12 (0deg), `rotate(90deg)` points it at 3. This is why the clock code never needs negative angles or offsets.

---

## Step 1: Centre something on the page

```jsx
<main className="page"> ... </main>
```

```css
* { margin: 0; padding: 0; box-sizing: border-box; }

.page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
```

| Property | Why |
| --- | --- |
| `margin: 0; padding: 0` on `*` | Browsers add default spacing (for example, `body` has 8px margin). Resetting it means only your own CSS sets the spacing. |
| `box-sizing: border-box` | Makes `width: 300px` mean **300px total, including padding and border**. Without it, padding and border are added on top, and circles end up bigger than you asked for. |
| `min-height: 100vh` | Makes `.page` at least as tall as the screen. Without a height, there is no vertical space to centre inside. |
| `display: flex` + `justify-content: center` + `align-items: center` | The standard way to centre a child horizontally and vertically. |

---

## Step 2: The outer ring (`.clock-container`)

```jsx
<div className="clock-container"></div>
```

```css
.clock-container {
  width: 300px;
  height: 300px;
  padding: 20px;
  background-color: var(--surface);
  border-radius: 50%;
  box-shadow: 0 10px 30px var(--shadow);
}
```

| Property | Why |
| --- | --- |
| `width` = `height` | A circle has to start as a square. |
| `border-radius: 50%` | Rounds each corner by half the width, which turns the square into a circle. |
| `padding: 20px` | Leaves a 20px white ring between the outer edge and the face inside. Because of `border-box`, the face gets 300 − 2×20 = **260px**. |
| `box-shadow: 0 10px 30px` | x offset 0, y offset 10px (the shadow falls downward), blur 30px. This makes the clock look like it is lifted off the page. |

---

## Step 3: The face, which is the stage for everything else

```jsx
<div className="clock-container">
  <div className="clock-face"></div>
</div>
```

```css
.clock-face {
  position: relative;   /* ← the most important line in the file */
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: var(--face);
  border: 4px solid var(--ink);
}
```

**Why `position: relative`?** Every mark, number and hand will use `position: absolute`. An absolutely positioned element measures `top`, `left` and `%` sizes from its nearest **positioned** ancestor. `position: relative` makes `.clock-face` that ancestor, so:

- `top: 50%; left: 50%` means "the centre of the face".
- `height: 50%` means "half the face's height", which is the radius.

Without `position: relative`, all of those values would be measured from the whole page.

`width: 100%; height: 100%` fills the container's content area (the 260px left after padding).

---

## Step 4: The centre dot (learn the centring trick)

```jsx
<div className="clock-face">
  <div className="center-circle" />
</div>
```

```css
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
```

`top: 50%; left: 50%` places the dot's **top-left corner** at the centre, so the dot hangs down and to the right:

```
      centre
        ●───┐
        │dot│      ← off-centre
        └───┘
```

`transform: translate(-50%, -50%)` moves the dot left by half **its own** width and up by half **its own** height. In `translate`, percentages refer to the element itself, not the parent. After the move, the dot's middle sits on the centre.

> **Key rule:** `top`/`left` percentages refer to the **parent**. `translate` percentages refer to the **element itself**.
> `top/left: 50%` + `translate(-50%, -50%)` = "put my centre on the parent's centre." The same pattern is reused for the numbers.

`z-index: 10` keeps the dot on top of the hands so it covers the point where they join.

---

## Step 5: One hand, standing still at 12 o'clock

A hand has to:

- start at the centre and point up, and
- spin around **its bottom end** (the centre of the clock), not around its own middle.

```jsx
<div className="hand second-hand" />
```

```css
.hand {
  position: absolute;
  bottom: 50%;
  left: 50%;
  transform-origin: bottom center;
  border-radius: 4px;
}

.second-hand {
  width: 2px;
  height: 45%;
  background-color: var(--accent);
}
```

| Property | Why |
| --- | --- |
| `bottom: 50%` | Puts the hand's **bottom edge** halfway up the face, at the centre line. The hand then extends upward toward 12. Using `top` would make it hang down instead. |
| `left: 50%` | Puts the hand's **left edge** on the vertical centre line. The hand is still half its width too far right, which Step 6 fixes. |
| `height: 45%` | The length is a percentage of the face, so the hand scales if the clock size changes. 45% is just under the 50% radius, so it stops short of the edge. |
| `transform-origin: bottom center` | Sets the pivot. By default, elements rotate around their **centre**, which would make the hand spin like a propeller. This makes it spin around its bottom-middle point, like a real clock hand. |
| `border-radius: 4px` | Slightly rounded ends. This is only for looks. |

---

## Step 6: Rotate the hand

The rotation goes in an **inline style**, because it changes every second:

```jsx
function Hand({ angle, className }) {
  return (
    <div
      className={`hand ${className}`}
      style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
    />
  );
}
```

**Why is `translateX(-50%)` here and not in the CSS?** An element has only one `transform` property. If the CSS class set `transform: translateX(-50%)` and the inline style set `transform: rotate(...)`, the inline value would **replace** the CSS value, and the centring would be lost. So both go into one value.

**What `translateX(-50%) rotate(θ)` does:** the hand rotates θ degrees around its bottom-middle (the `transform-origin`), and then the whole hand slides left by half its width. That slide places the pivot exactly on the clock's centre, for any angle.

> Order matters. CSS reads transforms right to left in terms of effect. If you write `rotate()` first, the slide happens along the rotated direction and the pivot drifts off-centre. Keep `translateX(-50%)` first.

---

## Step 7: Three hands and stacking

```jsx
<Hand className="hour-hand"   angle={hour} />
<Hand className="minute-hand" angle={min} />
<Hand className="second-hand" angle={sec} />
<div className="center-circle" />
```

```css
.hour-hand   { width: 6px; height: 30%; background-color: var(--ink);      z-index: 7; }
.minute-hand { width: 4px; height: 40%; background-color: var(--ink-soft); z-index: 8; }
.second-hand { width: 2px; height: 45%; background-color: var(--accent);   z-index: 9; }
```

- **Short and thick** (hour), **medium** (minute), **long and thin** (second): this is how people tell the hands apart at a glance.
- **`z-index`** decides which hand is drawn on top where they overlap. The thin red second hand goes on top (9), and the centre dot covers everything (10). Later elements in the DOM already draw on top, so the `z-index` values mainly make the order explicit and safe if you reorder the JSX.

---

## Step 8: Turn the time into angles

```js
const getAngles = (date) => {
  const s = date.getSeconds();
  const m = date.getMinutes();
  const h = date.getHours() % 12;
  return {
    sec: s * 6,
    min: m * 6 + s * 0.1,
    hour: h * 30 + m * 0.5,
  };
};
```

A full circle is 360°.

| Hand | Steps per circle | Degrees per step | Smooth "creep" |
| --- | --- | --- | --- |
| Second | 60 seconds | 360 / 60 = **6°** | none |
| Minute | 60 minutes | 360 / 60 = **6°** | + 6° / 60 = **0.1° per second** |
| Hour | 12 hours | 360 / 12 = **30°** | + 30° / 60 = **0.5° per minute** |

- `% 12` turns the 24-hour clock into a 12-hour clock: 15:00 becomes 3, which is 90°.
- **Why add the creep?** At 2:30 a real hour hand is halfway between 2 and 3, not sitting on 2. Without `+ m * 0.5`, the hour hand would jump forward once an hour.

Example for **3:30:15**:
- sec = 15 × 6 = **90°** (pointing at 3)
- min = 30 × 6 + 15 × 0.1 = **181.5°** (just past 6)
- hour = 3 × 30 + 30 × 0.5 = **105°** (halfway between 3 and 4)

---

## Step 9: Make it tick

```js
const [now, setNow] = useState(() => new Date());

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
```

- **`useState(() => new Date())`**: passing a function means the `Date` is created only on the first render, not thrown away on every re-render.
- **Why `setTimeout` instead of `setInterval(…, 1000)`?** Timers are never exact. `setInterval` slowly drifts, so the second hand can change at, say, 0.7s past each real second, and sometimes skip or repeat a second. Here each tick waits until the **next whole second**: if the time is 12:00:05.300, it waits 1000 − 300 = 700ms. Every tick corrects itself.
- **`return () => clearTimeout(id)`**: the cleanup stops the timer when the component unmounts. Otherwise the timer keeps calling `setNow` on a component that no longer exists.
- **`[]` dependencies**: the effect sets up the loop once. The loop then keeps itself going.

---

## Step 10: The 60 tick marks (the "invisible arm" trick)

This is the clever part. To place a mark at an angle, you could compute x/y with trigonometry. It is easier to **reuse rotation**: make an invisible arm from the top edge to the centre, rotate it like a hand, and draw a small tick at its outer end.

```js
const MARKS = Array.from({ length: 60 }, (_, i) => ({
  angle: i * 6,          // 0°, 6°, 12°, … 354°
  major: i % 5 === 0,    // every 5th mark is an hour mark
}));
```

```jsx
{MARKS.map(({ angle, major }) => (
  <div
    key={angle}
    className={major ? "mark major" : "mark"}
    style={{ transform: `rotate(${angle}deg)` }}
  />
))}
```

```css
/* the invisible arm */
.mark {
  position: absolute;
  top: 0;
  left: 50%;
  width: 0;
  height: 50%;
  transform-origin: bottom center;
}
```

| Property | Why |
| --- | --- |
| `top: 0; height: 50%` | The arm runs from the top edge of the face down to the exact centre, so it is one radius long. |
| `left: 50%` | Places it on the vertical centre line. |
| `width: 0` | The arm itself is invisible and has no width, so it needs no `translateX(-50%)` correction. Half of 0 is 0. |
| `transform-origin: bottom center` | The arm's bottom is the clock centre, so rotating it sweeps its top end around the edge of the face. |

Now draw the visible tick on the arm with a pseudo-element:

```css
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
```

| Property | Why |
| --- | --- |
| `content: ""` | A `::before` is not drawn at all unless it has `content`, even an empty one. |
| `position: absolute` | Positions the tick relative to its arm. Because the arm is rotated, the tick rotates with it automatically. |
| `top: 6px` | Moves the tick slightly inward from the outer end so it does not touch the face border. |
| `left: -1px` with `width: 2px` | The arm has zero width, so its "centre" is its left edge. Moving left by half the tick's width centres the tick on the arm. The major mark uses `-2px` for its `4px` width. |
| bigger, darker `.major` | Hour marks are longer, thicker and darker, so you can read the time without numbers. |

Using a pseudo-element means one `<div>` per mark instead of two.

---

## Step 11: The numbers (a little trigonometry)

Numbers must stay **upright**. If you used the rotating-arm trick, the "6" would be upside down. So for the numbers, compute each x/y position with sin/cos instead.

```js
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
```

Line by line:

1. **`n * 30`**: each number is 30° further around (12 numbers × 30° = 360°).
2. **`* Math.PI / 180`**: JavaScript's `sin`/`cos` use radians, not degrees.
3. **Start at the centre**: `50%, 50%`.
4. **Move out by the radius** in the direction of the angle:
   - `sin` gives the horizontal part. At 3 o'clock (90°), sin = 1, so the number goes fully right.
   - `cos` gives the vertical part. At 12 o'clock (0°), cos = 1, so the number goes fully up.
5. **Why `−` for top?** On screen, y grows **downward** (Step 0). Going "up" means making `top` smaller, so the code subtracts.

Why sin for x and cos for y, the reverse of what maths class teaches? In maths, 0° points **right** and angles go **counter-clockwise**. On a clock, 0° points **up** and angles go **clockwise**. Swapping sin and cos and flipping the y sign converts one system into the other.

Check at 3 o'clock: angle 90°, so left = 50 + 36×1 = **86%** and top = 50 − 36×0 = **50%**. That is the right edge, half-way down. ✓

```jsx
{NUMBERS.map(({ n, left, top }) => (
  <span key={n} className="number" style={{ left: `${left}%`, top: `${top}%` }}>
    {n}
  </span>
))}
```

```css
.number {
  position: absolute;
  transform: translate(-50%, -50%);
  font-size: 16px;
  font-weight: bold;
  color: var(--ink);
}
```

- `left`/`top` come from the maths. They are percentages, so the numbers scale with the clock.
- `translate(-50%, -50%)` is the centring trick from Step 4 again. It puts the **middle** of each number on its point. Without it, "12" would sit slightly right of centre and "6" too low.
- `NUMBER_RADIUS = 36` is smaller than the marks' 50%, so the numbers sit inside the ring of ticks.

---

## Step 12: Finishing touches

**CSS variables.** Colours are defined once and reused:

```css
:root {
  --bg: #f0f0f0;
  --ink: #333;
  --accent: #f00;
  /* … */
}
```

To change the theme, edit only `:root`.

**Accessibility.** Screen readers cannot "see" a drawing made of `<div>`s, so the whole clock is labelled as a single image:

```jsx
<div className="clock-container" role="img" aria-label={now.toLocaleTimeString()}>
```

A screen reader then reads it as, for example, "image, 3:30:15 PM".

---

## Cheat sheet

| Goal | Technique |
| --- | --- |
| Measure children from the clock, not the page | `position: relative` on `.clock-face` |
| Centre an element on a point | `top/left: 50%` + `translate(-50%, -50%)` |
| Make a hand stand up from the centre | `bottom: 50%; left: 50%` |
| Spin around one end | `transform-origin: bottom center` + `rotate()` |
| Keep the centring and the rotation together | Put both in a single `transform` (inline) |
| Place 60 marks around the edge | Invisible zero-width arm + `::before` tick |
| Place numbers that stay upright | `sin` / `cos` → `left` / `top` percentages |
| Tick on exact seconds without drift | `setTimeout(tick, 1000 - ms)` |

## Try it yourself

Change one thing at a time and watch what breaks. That is the fastest way to see why each line is there.

1. Remove `position: relative` from `.clock-face`. Everything flies to the page corners.
2. Remove `transform-origin` from `.hand`. The hands spin around their own middles.
3. Swap the order to `rotate(...) translateX(-50%)`. The pivot wobbles off-centre.
4. Remove `translate(-50%, -50%)` from `.number`. The numbers shift down and to the right.
5. Remove `+ m * 0.5` from the hour angle. The hour hand jumps once an hour instead of moving smoothly.
