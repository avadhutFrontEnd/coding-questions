import { STATUSES, useAttempts } from "./attemptsStore";

export default function AttemptPanel({ attemptKey }) {
  const attempt = useAttempts((s) => s.byVersion[attemptKey]) ?? {};
  const update = useAttempts((s) => s.update);
  const patch = (p) => update(attemptKey, p);

  return (
    <aside className="attempt">
      <h3 className="span-all">Your attempt</h3>
      <label>
        Status
        <select value={attempt.status ?? "not started"} onChange={(e) => patch({ status: e.target.value })}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>

      <div className="field">
        <span>Confidence</span>
        <div className="stars" role="radiogroup" aria-label="Confidence rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={attempt.rating === n}
              aria-label={`${n} of 5`}
              className={n <= (attempt.rating ?? 0) ? "on" : ""}
              onClick={() => patch({ rating: attempt.rating === n ? 0 : n })}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <label>
        Minutes taken
        <input
          type="number"
          min="0"
          value={attempt.minutes ?? ""}
          onChange={(e) => patch({ minutes: e.target.value === "" ? undefined : Number(e.target.value) })}
        />
      </label>

      <label className="span-all">
        Notes
        <textarea
          rows={4}
          value={attempt.notes ?? ""}
          onChange={(e) => patch({ notes: e.target.value })}
          placeholder="What tripped you up? What would you do differently?"
        />
      </label>

      {attempt.practicedAt && (
        <p className="muted small span-all last-updated">Last updated {new Date(attempt.practicedAt).toLocaleString()}</p>
      )}
    </aside>
  );
}
