import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../Modal";
import { addVersion } from "../practiceApi";

export default function AddVersionDialog({ question, onClose }) {
  const navigate = useNavigate();
  const [label, setLabel] = useState("");
  const [from, setFrom] = useState(""); // "" = blank template
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { qid, vid } = await addVersion({ qid: question.id, label, from: from || undefined });
      onClose();
      navigate(`/q/${qid}/${vid}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={`New version of ${question.title}`} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <label>
          Name
          <input autoFocus required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. retry with reducer" />
        </label>
        <label>
          Start from
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="">Blank template (practice from memory)</option>
            {question.versions.map((v) => (
              <option key={v.id} value={v.id}>
                Copy of {v.id} (practice a refactor)
              </option>
            ))}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? "Creating…" : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
