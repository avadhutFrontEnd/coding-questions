import { lazy } from "react";

// A version is either a single file  questions/<qid>/versions/<vid>.jsx
// or a folder with helpers           questions/<qid>/versions/<vid>/index.jsx
// Code is lazy-loaded; metadata is eager so the sidebar can render immediately.
const loaders = import.meta.glob([
  "../questions/*/versions/*.jsx",
  "../questions/*/versions/*/index.jsx",
]);
const metas = import.meta.glob("../questions/*/question.json", {
  eager: true,
  import: "default",
});

const VERSION_RE = /questions\/([^/]+)\/versions\/([^/]+?)(?:\/index)?\.jsx$/;

const versionsByQuestion = {};
for (const path of Object.keys(loaders)) {
  const m = path.match(VERSION_RE);
  if (!m) continue;
  const [, qid, vid] = m;
  (versionsByQuestion[qid] ??= []).push({
    id: vid,
    qid,
    path,
    // "v2-flat-map" -> number 2, label "flat map"
    number: Number(vid.match(/^v(\d+)/)?.[1] ?? 0),
    label: vid.replace(/^v\d+-?/, "").replace(/-/g, " ") || vid,
    // path relative to the project root, for "copy path"
    file: path.replace(/^\.\.\//, "src/"),
  });
}

// numeric: true so v10 sorts after v2
const byId = (a, b) => a.id.localeCompare(b.id, undefined, { numeric: true });

export const questions = Object.entries(metas)
  .map(([p, meta]) => {
    const id = p.match(/questions\/([^/]+)\//)[1];
    return {
      id,
      title: id,
      tags: [],
      ...meta,
      versions: (versionsByQuestion[id] ?? []).sort(byId),
    };
  })
  .filter((q) => !q.id.startsWith("_"))
  .sort((a, b) => a.title.localeCompare(b.title));

export const findQuestion = (qid) => questions.find((q) => q.id === qid);

export const findVersion = (qid, vid) =>
  findQuestion(qid)?.versions.find((v) => v.id === vid);

// Create each lazy() exactly once; calling lazy() during render would
// remount (and lose state) on every render.
const cache = {};
export const getComponent = (path) => (cache[path] ??= lazy(loaders[path]));

export const attemptKey = (qid, vid) => `${qid}/${vid}`;

// Raw source for the "Code" tab, loaded on demand.
const sources = import.meta.glob("../questions/*/versions/**/*.{jsx,js,tsx,ts,css}", {
  query: "?raw",
  import: "default",
});

// Files belonging to a version, entry file first:
// [{ name: "index.jsx", path, load: () => Promise<string> }]
export function versionFiles(version) {
  const isFolder = version.path.endsWith("/index.jsx");
  const prefix = isFolder ? version.path.slice(0, -"index.jsx".length) : null;
  return Object.keys(sources)
    .filter((p) => (isFolder ? p.startsWith(prefix) : p === version.path))
    .map((p) => ({ name: isFolder ? p.slice(prefix.length) : p.split("/").pop(), path: p, load: sources[p] }))
    .sort((a, b) =>
      a.path === version.path ? -1 : b.path === version.path ? 1 : a.name.localeCompare(b.name)
    );
}
