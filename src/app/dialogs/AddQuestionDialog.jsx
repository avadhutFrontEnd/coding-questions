import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../Modal";
import { addQuestion, editQuestion } from "../practiceApi";

// Pass `question` to edit an existing one; omit it to create a new one.
export default function AddQuestionDialog({ question, onClose }) {
  const editing = Boolean(question);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: question?.title ?? "",
    difficulty: question?.difficulty ?? "medium",
    tags: question?.tags?.join(", ") ?? "",
    prompt: question?.prompt ?? "",
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fields = {
      ...form,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (editing) {
        await editQuestion(question.id, fields);
        onClose(); // Vite hot-reloads question.json; the page updates by itself
      } else {
        const { qid, vid } = await addQuestion(fields);
        onClose();
        navigate(`/q/${qid}/${vid}`);
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? "Edit question" : "Add question"} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <label>
          Title
          <input autoFocus required value={form.title} onChange={set("title")} placeholder="e.g. Pagination" />
        </label>
        <label>
          Difficulty
          <select value={form.difficulty} onChange={set("difficulty")}>
            <option>easy</option>
            <option>medium</option>
            <option>hard</option>
          </select>
        </label>
        <label>
          <span>
            Tags <span className="muted">(comma separated)</span>
          </span>
          <input value={form.tags} onChange={set("tags")} placeholder="hooks, a11y" />
        </label>
        <label>
          Prompt
          <textarea rows={5} value={form.prompt} onChange={set("prompt")} placeholder="What should the component do?" />
        </label>
        {editing && (
          <p className="muted small" style={{ margin: 0 }}>
            Saved to <code>src/questions/{question.id}/question.json</code>. The URL stays <code>/q/{question.id}</code>.
          </p>
        )}
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
