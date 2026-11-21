import { useState } from "react";
import Modal from "./Modal";
import { canWrite, setLinks } from "./practiceApi";

// Recognise common sites from the URL so each link gets a label and colour.
const KINDS = [
  { test: /(^|\.)claude\.ai$/, name: "Claude", short: "C", color: "#d97757" },
  { test: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/, name: "ChatGPT", short: "G", color: "#10a37f" },
  { test: /(^|\.)codesandbox\.io$|(^|\.)csb\.app$/, name: "CodeSandbox", short: "CS", color: "#151515" },
  { test: /(^|\.)stackblitz\.com$/, name: "StackBlitz", short: "SB", color: "#1389fd" },
  { test: /(^|\.)codepen\.io$/, name: "CodePen", short: "CP", color: "#47494d" },
  { test: /(^|\.)github\.com$/, name: "GitHub", short: "GH", color: "#24292f" },
  { test: /(^|\.)(youtube\.com|youtu\.be)$/, name: "YouTube", short: "YT", color: "#e62117" },
  { test: /(^|\.)gemini\.google\.com$/, name: "Gemini", short: "Ge", color: "#4f7cf7" },
  { test: /(^|\.)(leetcode\.com|greatfrontend\.com|bigfrontend\.dev)$/, name: "Practice site", short: "P", color: "#f59e0b" },
  { test: /(^|\.)(react\.dev|developer\.mozilla\.org)$/, name: "Docs", short: "D", color: "#0284c7" },
];

function describeLink(url) {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    /* invalid URL: shown as plain link */
  }
  const kind = KINDS.find((k) => k.test.test(host)) ?? {
    name: host || "Link",
    short: (host[0] || "L").toUpperCase(),
    color: "#6b7280",
  };
  return { host, ...kind };
}

function AddLinkDialog({ onSave, onClose }) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  let detected = null;
  try {
    if (/^https?:\/\//i.test(url.trim())) detected = describeLink(new URL(url.trim()).href);
  } catch {
    detected = null;
  }

  const submit = async (e) => {
    e.preventDefault();
    let href = url.trim();
    if (!/^https?:\/\//i.test(href)) href = `https://${href}`;
    try {
      href = new URL(href).href;
    } catch {
      setError("That doesn't look like a valid URL.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave({ url: href, title: title.trim() });
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Add link" onClose={onClose}>
      <form onSubmit={submit} className="form">
        <label>
          URL
          <input
            autoFocus
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://claude.ai/chat/…  or  https://codesandbox.io/…"
          />
        </label>
        {detected && (
          <p className="muted small" style={{ margin: "-6px 0 0" }}>
            Detected: <strong>{detected.name}</strong>
          </p>
        )}
        <label>
          <span>
            Title <span className="muted">(optional)</span>
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={detected ? `e.g. ${detected.name}: explained the debounce bug` : "What is this link?"}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? "Saving…" : "Add link"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function LinksSection({ question }) {
  const links = question.links ?? [];
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);

  const save = (next) => setLinks(question.id, next);

  const remove = async (i) => {
    const link = links[i];
    if (!window.confirm(`Remove link "${link.title || describeLink(link.url).host}"?`)) return;
    try {
      setError(null);
      await save(links.filter((_, j) => j !== i));
    } catch (err) {
      setError(err.message);
    }
  };

  if (links.length === 0 && !canWrite) return null;

  return (
    <section className="links" aria-label="Links">
      <div className="links-head">
        <h2 className="nav-heading">Links</h2>
        {canWrite && (
          <button className="link-add" onClick={() => setAdding(true)}>
            <span aria-hidden="true">+</span> Add link
          </button>
        )}
      </div>

      {links.length === 0 ? (
        <p className="muted small links-empty">
          Attach Claude or ChatGPT chats, a CodeSandbox, docs, or anything else that helped with this question.
        </p>
      ) : (
        <ul className="link-list">
          {links.map((l, i) => {
            const d = describeLink(l.url);
            return (
              <li key={`${l.url}-${i}`} className="link-item">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="link-card" title={l.url}>
                  <span className="link-badge" style={{ background: d.color }} aria-hidden="true">
                    {d.short}
                  </span>
                  <span className="link-text">
                    <span className="link-title">{l.title || d.name}</span>
                    <span className="link-host">{d.host}</span>
                  </span>
                  <svg className="link-ext" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </a>
                {canWrite && (
                  <button className="link-remove" onClick={() => remove(i)} aria-label={`Remove ${l.title || d.name}`} title="Remove link">
                    ×
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="error">{error}</p>}
      {adding && <AddLinkDialog onSave={(link) => save([...links, link])} onClose={() => setAdding(false)} />}
    </section>
  );
}
