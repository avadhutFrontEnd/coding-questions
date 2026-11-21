// Dev-only Vite plugin: lets the hub's "Add question" / "Add version" buttons
// create template files on disk. configureServer only runs under `npm run dev`,
// so none of this exists in a production build.
//
// You still write the component code yourself in VS Code; this only scaffolds files.
import fs from "node:fs";
import path from "node:path";
import { exec } from "node:child_process";

const slug = (s = "") =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;

export default function practice({ openInEditor = true } = {}) {
  const projectRoot = process.cwd();
  const root = path.resolve(projectRoot, "src/questions");
  const template = () => fs.readFileSync(path.join(root, "_templates/version.jsx"), "utf8");

  const rel = (abs) => path.relative(projectRoot, abs).split(path.sep).join("/");
  const open = (abs) => openInEditor && exec(`code "${abs}"`, () => {}); // ignore if `code` isn't on PATH

  // existing versions: "v1-foo.jsx" -> { id: "v1-foo", isDir: false }
  const listVersions = (dir) =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir, { withFileTypes: true })
          .filter((d) => (d.isDirectory() ? fs.existsSync(path.join(dir, d.name, "index.jsx")) : d.name.endsWith(".jsx")))
          .map((d) => ({ id: d.name.replace(/\.jsx$/, ""), isDir: d.isDirectory() }))
      : [];
  const nextNumber = (versions) =>
    Math.max(0, ...versions.map((v) => Number(v.id.match(/^v(\d+)/)?.[1] ?? 0))) + 1;

  function handle({ type, title, difficulty, tags, prompt, qid, label, from, file, links }) {
    if (type === "question") {
      const id = slug(title);
      if (!id) throw new Error("Title is required");
      const qdir = path.join(root, id);
      if (fs.existsSync(qdir)) throw new Error(`Question "${id}" already exists`);
      const vdir = path.join(qdir, "versions");
      fs.mkdirSync(vdir, { recursive: true });
      const meta = { title: String(title).trim(), difficulty, tags: Array.isArray(tags) ? tags : [], prompt };
      fs.writeFileSync(path.join(qdir, "question.json"), JSON.stringify(meta, null, 2) + "\n");
      const vid = "v1-first-attempt";
      const out = path.join(vdir, `${vid}.jsx`);
      fs.writeFileSync(out, template());
      open(out);
      return { qid: id, vid, file: rel(out) };
    }

    if (type === "edit-question") {
      // Only question.json changes; the folder (question id / URL) stays the same,
      // so versions and saved attempts keep working.
      if (!ID_RE.test(qid || "")) throw new Error("Bad question id");
      const metaFile = path.join(root, qid, "question.json");
      if (!fs.existsSync(metaFile)) throw new Error(`Question "${qid}" not found`);
      if (!String(title || "").trim()) throw new Error("Title is required");
      const prev = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      const meta = {
        ...prev, // keep any extra fields you added by hand
        title: String(title).trim(),
        difficulty,
        tags: Array.isArray(tags) ? tags : [],
        prompt,
      };
      fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
      return { qid, file: rel(metaFile) };
    }

    if (type === "set-links") {
      // Replace the question's links list (Claude / ChatGPT chats, CodeSandbox, docs…)
      if (!ID_RE.test(qid || "")) throw new Error("Bad question id");
      const metaFile = path.join(root, qid, "question.json");
      if (!fs.existsSync(metaFile)) throw new Error(`Question "${qid}" not found`);
      if (!Array.isArray(links) || links.length > 100) throw new Error("Links must be a list (max 100)");
      const clean = links.map((l, i) => {
        let u;
        try {
          u = new URL(String(l?.url || "").trim());
        } catch {
          throw new Error(`Link ${i + 1}: not a valid URL`);
        }
        if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error(`Link ${i + 1}: only http(s) links`);
        const title = String(l?.title || "").trim().slice(0, 200);
        return title ? { title, url: u.href } : { url: u.href };
      });
      const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      meta.links = clean;
      fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
      return { qid, file: rel(metaFile) };
    }

    if (type === "version") {
      if (!ID_RE.test(qid || "")) throw new Error("Bad question id");
      const vdir = path.join(root, qid, "versions");
      if (!fs.existsSync(path.join(root, qid))) throw new Error(`Question "${qid}" not found`);
      fs.mkdirSync(vdir, { recursive: true });
      const existing = listVersions(vdir);
      const vid = `v${nextNumber(existing)}${slug(label) ? `-${slug(label)}` : ""}`;

      let out;
      if (from) {
        const src = existing.find((v) => v.id === from);
        if (!src) throw new Error(`Version "${from}" not found`);
        if (src.isDir) {
          // multi-file version: copy the whole folder
          fs.cpSync(path.join(vdir, from), path.join(vdir, vid), { recursive: true });
          out = path.join(vdir, vid, "index.jsx");
        } else {
          out = path.join(vdir, `${vid}.jsx`);
          fs.copyFileSync(path.join(vdir, `${from}.jsx`), out);
        }
      } else {
        out = path.join(vdir, `${vid}.jsx`);
        fs.writeFileSync(out, template());
      }
      open(out);
      return { qid, vid, file: rel(out) };
    }

    if (type === "open") {
      const abs = path.resolve(projectRoot, String(file || ""));
      if (!abs.startsWith(root + path.sep) || !fs.existsSync(abs)) throw new Error("File not found");
      exec(`code "${abs}"`, (err) => err && console.warn("[practice] could not run `code`:", err.message));
      return { file: rel(abs) };
    }

    throw new Error(`Unknown action "${type}"`);
  }

  return {
    name: "practice-writer",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__practice", (req, res) => {
        const reply = (status, data) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };
        // JSON-only POST forces a CORS preflight, so other websites can't trigger writes.
        if (req.method !== "POST" || !String(req.headers["content-type"]).startsWith("application/json")) {
          return reply(405, { error: "POST application/json only" });
        }
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          try {
            reply(200, handle(JSON.parse(body)));
          } catch (err) {
            reply(400, { error: err.message });
          }
        });
      });
    },
  };
}
