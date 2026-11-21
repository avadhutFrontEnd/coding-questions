import { Link, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { questions } from "./registry";

export default function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

export function Home() {
  if (questions.length === 0) {
    return (
      <div className="empty">
        <h1>No questions yet</h1>
        <p className="muted">
          Click <strong>+ Add question</strong>, or create a folder in <code>src/questions/</code> with a{" "}
          <code>question.json</code> and a <code>versions/v1-first-attempt.jsx</code>.
        </p>
      </div>
    );
  }
  const total = questions.reduce((n, q) => n + q.versions.length, 0);
  return (
    <div className="home">
      <h1>Practice Hub</h1>
      <p className="muted">
        {questions.length} questions · {total} versions. Pick one from the sidebar, then write your solution in VS
        Code. The page reloads when you save.
      </p>
      <div className="cards">
        {questions.map((q) => (
          <Link key={q.id} to={`/q/${q.id}`} className="card">
            <strong>{q.title}</strong>
            {q.difficulty && <span className={`pill ${q.difficulty}`}>{q.difficulty}</span>}
            <span className="muted small">{q.versions.length} version(s)</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
