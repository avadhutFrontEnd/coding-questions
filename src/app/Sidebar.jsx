import { useState } from "react";
import { NavLink } from "react-router-dom";
import { attemptKey, questions } from "./registry";
import { useAttempts } from "./attemptsStore";
import { canWrite } from "./practiceApi";
import AddQuestionDialog from "./dialogs/AddQuestionDialog";
import { applyTheme, getTheme } from "./theme";

const Svg = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const THEMES = [
  { id: "light", label: "Light", icon: <Svg><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg> },
  { id: "dark", label: "Dark", icon: <Svg><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></Svg> },
  { id: "system", label: "System", icon: <Svg><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8M12 16v4" /></Svg> },
];

export default function Sidebar() {
  const byVersion = useAttempts((s) => s.byVersion);
  const [filter, setFilter] = useState("");
  const [adding, setAdding] = useState(false);
  const [theme, setTheme] = useState(getTheme);
  const chooseTheme = (t) => {
    applyTheme(t);
    setTheme(t);
  };

  const f = filter.trim().toLowerCase();
  const shown = questions.filter(
    (q) => !f || q.title.toLowerCase().includes(f) || q.tags?.some((t) => t.toLowerCase().includes(f))
  );

  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark" aria-hidden="true">{"</>"}</span>
        Practice Hub
      </NavLink>

      <div className="search-wrap">
        <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          className="search"
          type="search"
          placeholder="Filter questions"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter questions"
        />
      </div>

      <h2 className="nav-heading">Questions</h2>
      <ul className="q-list">
        {shown.map((q) => {
          const latest = q.versions.at(-1);
          const status = latest && byVersion[attemptKey(q.id, latest.id)]?.status;
          return (
            <li key={q.id}>
              <NavLink to={`/q/${q.id}`} className="q-link">
                <span className={`dot ${status?.replace(" ", "-") ?? ""}`} title={status ?? "not started"} />
                <span className="q-title">{q.title}</span>
                <span className="count" title="versions">{q.versions.length}</span>
              </NavLink>
            </li>
          );
        })}
        {shown.length === 0 && <li className="muted small pad">No questions match.</li>}
      </ul>

      <div className="sidebar-footer">
        {canWrite && (
          <button className="primary add-q" onClick={() => setAdding(true)}>
            Add question
          </button>
        )}
        <div className="seg theme-seg" role="radiogroup" aria-label="Theme">
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={theme === t.id}
              aria-label={t.label}
              title={t.label}
              className={theme === t.id ? "on" : ""}
              onClick={() => chooseTheme(t.id)}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>
      {adding && <AddQuestionDialog onClose={() => setAdding(false)} />}
    </aside>
  );
}
