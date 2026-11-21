import { useState } from "react";

/* ---------- pure tree helpers (immutable, recursive) ---------- */
const makeNode = (type, name) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type,
  name,
  child: [],
});

// apply fn to the node with `id`, rebuild the path above it
const updateNode = (nodes, id, fn) =>
  nodes.map((n) =>
    n.id === id ? fn(n) : { ...n, child: updateNode(n.child, id, fn) }
  );

const removeNode = (nodes, id) =>
  nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, child: removeNode(n.child, id) }));

const folderIds = (nodes) =>
  nodes.flatMap((n) => (n.type === "folder" ? [n.id, ...folderIds(n.child)] : []));

/* ---------- one recursive row ---------- */
function Node({ node, collapsed, onToggle, editingId, setEditingId, onRename, onAdd, onDelete }) {
  const open = !collapsed[node.id];
  const isFolder = node.type === "folder";
  const isEditing = editingId === node.id;

  const commit = (e) => {
    const value = e.target.value.trim();
    if (value) onRename(node.id, value);
    setEditingId(null);
  };

  return (
    <div>
      <div className="row">
        {isFolder ? (
          <button
            className="chevron"
            onClick={() => onToggle(node.id)}
            aria-expanded={open}
            aria-label={open ? "Collapse" : "Expand"}
          >
            {open ? "▾" : "▸"}
          </button>
        ) : (
          <span className="chevron" />
        )}
        <span className="icon">{isFolder ? (open ? "📂" : "📁") : "📄"}</span>

        {isEditing ? (
          <input
            autoFocus
            defaultValue={node.name}
            onFocus={(e) => e.target.select()}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit(e);
              if (e.key === "Escape") setEditingId(null);
            }}
          />
        ) : (
          <span
            className="name"
            title="Click to rename"
            onClick={() => setEditingId(node.id)}
          >
            {node.name}
          </span>
        )}

        <span className="actions">
          {isFolder && (
            <>
              <button onClick={() => onAdd(node.id, "folder")}>+ Folder</button>
              <button onClick={() => onAdd(node.id, "file")}>+ File</button>
            </>
          )}
          <button className="danger" onClick={() => onDelete(node.id)}>
            Delete
          </button>
        </span>
      </div>

      {isFolder && open && node.child.length > 0 && (
        <div className="children">
          {node.child.map((c) => (
            <Node
              key={c.id}
              node={c}
              collapsed={collapsed}
              onToggle={onToggle}
              editingId={editingId}
              setEditingId={setEditingId}
              onRename={onRename}
              onAdd={onAdd}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [dataJson, setDataJson] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [collapsed, setCollapsed] = useState({}); // { [folderId]: true }

  const toggle = (id) => setCollapsed((c) => ({ ...c, [id]: !c[id] }));
  const expandAll = () => setCollapsed({});
  const collapseAll = () =>
    setCollapsed(Object.fromEntries(folderIds(dataJson).map((id) => [id, true])));

  const addRootFolder = () => {
    if (!name.trim()) return;
    setDataJson([makeNode("folder", name.trim())]);
    setName("");
  };

  const handleAdd = (parentId, type) => {
    const node = makeNode(type, type === "folder" ? "New folder" : "New file");
    setDataJson((prev) =>
      updateNode(prev, parentId, (p) => ({ ...p, child: [...p.child, node] }))
    );
    setEditingId(node.id); // jump straight into rename
  };

  const handleRename = (id, newName) =>
    setDataJson((prev) => updateNode(prev, id, (n) => ({ ...n, name: newName })));

  const handleDelete = (id) => setDataJson((prev) => removeNode(prev, id));

  return (
    <>
      <style>{css}</style>
      <main className="page">
        {dataJson.length === 0 ? (
          <div className="card">
            <h3>Create a root folder</h3>
            <div className="form">
              <input
                placeholder="Folder name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRootFolder()}
              />
              <button
                className="primary"
                onClick={addRootFolder}
                disabled={!name.trim()}
              >
                Add root folder
              </button>
            </div>
          </div>
        ) : (
          <div className="card tree">
            <div className="toolbar">
              <button onClick={expandAll}>Expand all</button>
              <button onClick={collapseAll}>Collapse all</button>
            </div>
            {dataJson.map((item) => (
              <Node
                key={item.id}
                node={item}
                collapsed={collapsed}
                onToggle={toggle}
                editingId={editingId}
                setEditingId={setEditingId}
                onRename={handleRename}
                onAdd={handleAdd}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

/* ---------- CSS ---------- */
const css = `
  :root {
    --text: #1f2937;
    --muted: #64748b;
    --bg: #f3f4f6;
    --surface: #fff;
    --border: #e5e7eb;
    --border-strong: #cbd5e1;
    --hover: #f1f5f9;
    --hover-subtle: #f8fafc;
    --hover-strong: #e2e8f0;
    --primary: #4f46e5;
    --primary-hover: #4338ca;
    --focus: #6366f1;
    --danger: #b91c1c;

    --radius: 6px;
    --radius-lg: 8px;
    --font: 15px/1.4 system-ui, sans-serif;
    --font-sm: 13px;
    --indent: 11px;
    --indent-pad: 14px;
    --row-height: 36px;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font: var(--font);
    color: var(--text);
    background: var(--bg);
  }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 16px;
  }

  .card {
    width: min(560px, 100%);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 20px;
  }

  .card h3 {
    margin: 0 0 12px;
  }

  .form {
    display: flex;
    gap: 8px;
  }

  input {
    flex: 1;
    min-width: 0;
    padding: 6px 10px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius);
    font: inherit;
  }

  input:focus {
    outline: 2px solid var(--focus);
    outline-offset: -1px;
  }

  button {
    padding: 5px 10px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius);
    background: var(--surface);
    font: inherit;
    font-size: var(--font-sm);
    cursor: pointer;
  }

  button:hover {
    background: var(--hover);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .primary {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
  }

  .primary:hover:not(:disabled) {
    background: var(--primary-hover);
  }

  .danger {
    color: var(--danger);
  }

  /* the tree: indent + guide line = hierarchy with 1 rule */
  .children {
    margin-left: var(--indent);
    padding-left: var(--indent-pad);
    border-left: 1px solid var(--border);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--row-height);
    padding: 4px 6px;
    border-radius: var(--radius);
  }

  .row:hover {
    background: var(--hover-subtle);
  }

  .icon {
    user-select: none;
  }

  .chevron {
    width: 22px;
    padding: 0;
    border: 0;
    background: none;
    font-size: 14px;
    color: var(--muted);
  }

  .chevron:hover {
    background: var(--hover-strong);
  }

  .toolbar {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border);
  }

  .name {
    cursor: text;
  }

  .actions {
    margin-left: auto;
    display: flex;
    gap: 4px;
    opacity: 0;
  }

  .row:hover .actions,
  .row:focus-within .actions {
    opacity: 1;
  }
`;
