import { useState } from "react";
import { Navigate, NavLink, Outlet, useParams } from "react-router-dom";
import { attemptKey, findQuestion, findVersion } from "./registry";
import { useAttempts } from "./attemptsStore";
import { canWrite, openInEditor } from "./practiceApi";
import AttemptPanel from "./AttemptPanel";
import AddVersionDialog from "./dialogs/AddVersionDialog";
import AddQuestionDialog from "./dialogs/AddQuestionDialog";
import LinksSection from "./LinksSection";

export function LatestRedirect() {
  const { qid } = useParams();
  const latest = findQuestion(qid)?.versions.at(-1);
  return latest ? <Navigate replace to={latest.id} /> : null;
}

export default function QuestionPage() {
  const { qid, vid } = useParams();
  const question = findQuestion(qid);
  const version = vid ? findVersion(qid, vid) : null;
  const byVersion = useAttempts((s) => s.byVersion);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState(null);

  if (!question) return <p className="muted">Question “{qid}” not found.</p>;

  const flash = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(null), 2000);
  };

  const copyPath = async () => {
    try {
      await navigator.clipboard.writeText(version.file);
      flash("Path copied");
    } catch {
      flash(version.file);
    }
  };

  const openFile = () =>
    openInEditor(version.file)
      .then(() => flash("Opening in VS Code…"))
      .catch((e) => flash(e.message));

  return (
    <div className="question">
      <header className="q-header">
        <div>
          <p className="eyebrow">Practice question</p>
          <h1>{question.title}</h1>
          <div className="meta">
            {question.difficulty && <span className={`pill ${question.difficulty}`}>{question.difficulty}</span>}
            {question.tags?.map((t) => (
              <span key={t} className="pill tag">{t}</span>
            ))}
          </div>
          {question.prompt && <p className="prompt">{question.prompt}</p>}
        </div>
        {canWrite && (
          <button className="edit-q" onClick={() => setEditing(true)} title="Edit title, difficulty, tags and prompt">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            Edit
          </button>
        )}
      </header>

      <LinksSection question={question} />

      <nav className="tabs" aria-label="Versions">
        {question.versions.map((v) => {
          const a = byVersion[attemptKey(qid, v.id)];
          return (
            <NavLink key={v.id} to={`/q/${qid}/${v.id}`} className="tab" title={v.file}>
              <span className={`dot ${a?.status?.replace(" ", "-") ?? ""}`} />
              v{v.number || "?"} <span className="tab-label">{v.label}</span>
              {a?.rating ? <span className="tab-rating">{"★".repeat(a.rating)}</span> : null}
            </NavLink>
          );
        })}
        {canWrite && (
          <button className="tab add" onClick={() => setAdding(true)}>
            <span aria-hidden="true">+</span> New version
          </button>
        )}
      </nav>

      {question.versions.length === 0 ? (
        <div className="empty">
          <p>No versions yet.</p>
          <p className="muted">
            Add one with the button above, or create <code>src/questions/{qid}/versions/v1-first-attempt.jsx</code>.
          </p>
        </div>
      ) : (
        <div className="workspace">
          <section className="stage">
            {version && (
              <div className="toolbar">
                <code className="path">{version.file}</code>
                <button onClick={copyPath}>Copy path</button>
                {canWrite && <button onClick={openFile}>Open in VS Code</button>}
                {msg && <span className="flash">{msg}</span>}
              </div>
            )}
            <Outlet />
          </section>
          {version && <AttemptPanel key={version.id} attemptKey={attemptKey(qid, version.id)} />}
        </div>
      )}

      {adding && <AddVersionDialog question={question} onClose={() => setAdding(false)} />}
      {editing && <AddQuestionDialog question={question} onClose={() => setEditing(false)} />}
    </div>
  );
}
