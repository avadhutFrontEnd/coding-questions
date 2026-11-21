// Talks to the dev-only Vite plugin (vite-plugin-practice.js).
// Only works under `npm run dev`; a production build has no file writer.
export const canWrite = import.meta.env.DEV;

async function call(payload) {
  const res = await fetch("/__practice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);
  return data; // { qid, vid, file }
}

export const addQuestion = (fields) => call({ type: "question", ...fields });
export const editQuestion = (qid, fields) => call({ type: "edit-question", qid, ...fields });
export const setLinks = (qid, links) => call({ type: "set-links", qid, links });
export const addVersion = (fields) => call({ type: "version", ...fields });
export const openInEditor = (file) => call({ type: "open", file });
