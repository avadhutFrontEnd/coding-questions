// Checkbox tree with "Checked Items" JSON panel.
// Ported from "File Manger Code/tree_view_component.html" (vanilla JS) to React.
import { useEffect, useRef, useState } from "react";
import {
  CheckMark,
  ChevronIcon,
  CloseIcon,
  FileIcon,
  FilePlusIcon,
  FolderIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  GlobeIcon,
  PencilIcon,
  SendIcon,
  TrashIcon,
} from "./icons";
import "./FileTree.css";

const DATA = [
  {
    id: "science",
    label: "Science",
    type: "folder",
    children: [
      {
        id: "physics",
        label: "Physics",
        type: "folder",
        children: [
          {
            id: "mechanics",
            label: "Mechanics",
            type: "folder",
            children: [
              { id: "newton1", label: "Newton's First Law", type: "item" },
              { id: "newton2", label: "Newton's Second Law", type: "item" },
              { id: "newton3", label: "Newton's Third Law", type: "item" },
              {
                id: "momentum",
                label: "Conservation of Momentum",
                type: "item",
              },
            ],
          },
          {
            id: "thermo",
            label: "Thermodynamics",
            type: "folder",
            children: [],
          },
        ],
      },
      {
        id: "chemistry",
        label: "Chemistry",
        type: "folder",
        children: [
          {
            id: "organic",
            label: "Organic Chemistry",
            type: "folder",
            children: [
              { id: "alkanes", label: "Alkanes", type: "item" },
              { id: "alkenes", label: "Alkenes", type: "item" },
              { id: "alcohols", label: "Alcohols", type: "item" },
              { id: "ketones", label: "Ketones", type: "item" },
            ],
          },
        ],
      },
    ],
  },
];

/* ---------- pure tree helpers ---------- */

// A node plus everything below it, in tree order.
// Checking cascades DOWN only: a folder checks/unchecks its whole subtree,
// a file only itself, and parents are never changed by their children.
const getSubtree = (node) => [
  node,
  ...(node.children ?? []).flatMap(getSubtree),
];

// Immutable add / rename / delete (rebuild only the path to the changed node).
const addChild = (nodes, parentId, child) =>
  nodes.map((n) =>
    n.id === parentId
      ? { ...n, children: [...n.children, child] }
      : n.children
        ? { ...n, children: addChild(n.children, parentId, child) }
        : n,
  );

const renameNode = (nodes, id, label) =>
  nodes.map((n) =>
    n.id === id
      ? { ...n, label }
      : n.children
        ? { ...n, children: renameNode(n.children, id, label) }
        : n,
  );

const removeNode = (nodes, id) =>
  nodes
    .filter((n) => n.id !== id)
    .map((n) =>
      n.children ? { ...n, children: removeNode(n.children, id) } : n,
    );

// How long a click on a name waits for a possible second click.
const DOUBLE_CLICK_MS = 250;

const newId = (() => {
  let count = 0;
  return (type) => `${type}-${Date.now()}-${count++}`;
})();

// Visible rows as a flat list, so neighbouring highlighted rows can merge in CSS.
const flatten = (nodes, expanded, depth = 0) =>
  nodes.flatMap((node) => [
    { node, depth },
    ...(node.type === "folder" && expanded[node.id]
      ? flatten(node.children, expanded, depth + 1)
      : []),
  ]);

// Root gets a globe, first-level folders a closed folder, deeper ones an open folder.
const NodeIcon = ({ node, depth }) => {
  if (node.type === "item")
    return <FileIcon className="tree-icon tree-icon--file" />;
  if (depth === 0) return <GlobeIcon className="tree-icon tree-icon--root" />;
  if (depth === 1)
    return <FolderIcon className="tree-icon tree-icon--folder" />;
  return <FolderOpenIcon className="tree-icon tree-icon--subfolder" />;
};

export default function App() {
  const [tree, setTree] = useState(DATA);
  // The row whose name is being typed; isNew = remove it if left empty.
  const [editing, setEditing] = useState(null); // { id, isNew } | null
  const [checked, setChecked] = useState(() => new Set());
  const [expanded, setExpanded] = useState({
    science: true,
    physics: true,
    mechanics: true,
    chemistry: true,
    organic: true,
  });
  const [sent, setSent] = useState(false);
  const sentTimer = useRef(null);
  // Pending single-click on a name; cancelled if it turns into a double-click.
  const clickTimer = useRef(null);
  useEffect(
    () => () => {
      clearTimeout(sentTimer.current);
      clearTimeout(clickTimer.current);
    },
    [],
  );

  const allNodes = tree.flatMap(getSubtree);

  // Checked nodes (folders and files) in tree order, not click order.
  const checkedItems = allNodes.filter((n) => checked.has(n.id));
  const total = checkedItems.length;
  const json = checkedItems.map((i) => ({
    id: i.id,
    name: i.label,
    type: i.type,
    checked: true,
  }));

  const toggleNode = (node) => {
    // Read from `prev`, not `checked`: this may run from a delayed click.
    setChecked((prev) => {
      const turnOn = !prev.has(node.id);
      const next = new Set(prev);
      getSubtree(node).forEach((n) =>
        turnOn ? next.add(n.id) : next.delete(n.id),
      );
      return next;
    });
  };

  const toggleExpand = (id) => setExpanded((e) => ({ ...e, [id]: !e[id] }));
  const checkAll = () => setChecked(new Set(allNodes.map((n) => n.id)));
  const uncheckAll = () => setChecked(new Set());

  // Add an empty child (or top-level folder), open the parent, start naming it.
  const addNode = (parentId, type) => {
    const child =
      type === "folder"
        ? { id: newId(type), label: "", type, children: [] }
        : { id: newId(type), label: "", type: "item" };
    if (parentId) {
      setTree((t) => addChild(t, parentId, child));
      setExpanded((e) => ({ ...e, [parentId]: true }));
    } else {
      setTree((t) => [...t, child]);
    }
    setEditing({ id: child.id, isNew: true });
  };

  const finishEditing = (node, value) => {
    const label = value.trim();
    if (label) setTree((t) => renameNode(t, node.id, label));
    else if (editing?.isNew) setTree((t) => removeNode(t, node.id));
    setEditing(null);
  };

  const deleteNode = (node) => {
    const subtree = getSubtree(node);
    const inside = subtree.length - 1;
    if (
      inside > 0 &&
      !window.confirm(
        `Delete "${node.label}" and the ${inside} item(s) inside it?`,
      )
    )
      return;
    setTree((t) => removeNode(t, node.id));
    // Forget the deleted rows' checkboxes so they don't linger in the count.
    setChecked((prev) => {
      const next = new Set(prev);
      subtree.forEach((n) => next.delete(n.id));
      return next;
    });
  };

  const send = () => {
    if (total === 0) return;
    // The original called claude.ai's sendPrompt(); here we just log the payload.
    console.log("Sending items:", json);
    setSent(true);
    clearTimeout(sentTimer.current);
    sentTimer.current = setTimeout(() => setSent(false), 1500);
  };

  return (
    <div className="panel-container">
      <div className="left-column">
        <section className="panel left-panel">
          <div className="panel-header">
            <div className="counter">
              <button
                type="button"
                className="icon-btn"
                aria-label="Clear selection"
                onClick={uncheckAll}
                disabled={total === 0}
              >
                <CloseIcon size={16} />
              </button>
              <span>{total} selected</span>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="text-btn text-btn--check"
                onClick={checkAll}
              >
                Check
              </button>
              <button
                type="button"
                className="text-btn text-btn--uncheck"
                onClick={uncheckAll}
              >
                Uncheck
              </button>
            </div>
          </div>

          <ul className="tree" role="tree">
            {flatten(tree, expanded).map(({ node, depth }) => {
              const isFolder = node.type === "folder";
              const isChecked = checked.has(node.id);
              const isOpen = !!expanded[node.id];
              return (
                <li
                  key={node.id}
                  role="treeitem"
                  aria-expanded={isFolder ? isOpen : undefined}
                  aria-checked={isChecked}
                  className={`row${isChecked ? " is-checked" : ""}`}
                  style={{ "--depth": depth }}
                  onClick={(e) => {
                    // Checkbox / icon / empty space: toggle right away.
                    if (!e.target.closest(".label")) return toggleNode(node);
                    // On the name: wait to see if a second click follows
                    // (double-click = rename), so the row doesn't flicker.
                    clearTimeout(clickTimer.current);
                    if (e.detail > 1) return;
                    clickTimer.current = setTimeout(
                      () => toggleNode(node),
                      DOUBLE_CLICK_MS,
                    );
                  }}
                >
                  {isFolder ? (
                    <button
                      type="button"
                      className={`chevron${isOpen ? " is-open" : ""}`}
                      aria-label={
                        isOpen
                          ? `Collapse ${node.label}`
                          : `Expand ${node.label}`
                      }
                      onClick={(e) => {
                        e.stopPropagation(); // don't toggle the checkbox
                        toggleExpand(node.id);
                      }}
                    >
                      <ChevronIcon size={16} />
                    </button>
                  ) : (
                    <span className="chevron" />
                  )}
                  <span
                    className={`checkbox${isChecked ? " is-checked" : ""}`}
                    aria-hidden="true"
                  >
                    {isChecked && <CheckMark />}
                  </span>
                  <NodeIcon node={node} depth={depth} />
                  {editing?.id === node.id ? (
                    <input
                      className="name-input"
                      autoFocus
                      defaultValue={node.label}
                      placeholder={isFolder ? "Folder name" : "File name"}
                      aria-label={isFolder ? "Folder name" : "File name"}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={(e) => finishEditing(node, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                        if (e.key === "Escape") {
                          // new row: discard it; existing row: keep old name
                          e.currentTarget.value = editing.isNew
                            ? ""
                            : node.label;
                          e.currentTarget.blur();
                        }
                      }}
                    />
                  ) : (
                    <span
                      className="label"
                      title="Double-click to rename"
                      onDoubleClick={() => {
                        clearTimeout(clickTimer.current);
                        setEditing({ id: node.id, isNew: false });
                      }}
                    >
                      {node.label}
                    </span>
                  )}

                  {/* hover actions; stopPropagation so they don't toggle the checkbox */}
                  <span
                    className="row-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isFolder && (
                      <>
                        <button
                          type="button"
                          className="action-btn"
                          title="Add file"
                          aria-label={`Add file to ${node.label}`}
                          onClick={() => addNode(node.id, "item")}
                        >
                          <FilePlusIcon size={16} />
                        </button>
                        <button
                          type="button"
                          className="action-btn"
                          title="Add folder"
                          aria-label={`Add folder to ${node.label}`}
                          onClick={() => addNode(node.id, "folder")}
                        >
                          <FolderPlusIcon size={16} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="action-btn"
                      title="Rename"
                      aria-label={`Rename ${node.label}`}
                      onClick={() => setEditing({ id: node.id, isNew: false })}
                    >
                      <PencilIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn--danger"
                      title="Delete"
                      aria-label={`Delete ${node.label}`}
                      onClick={() => deleteNode(node)}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>

          {tree.length === 0 && (
            <p className="tree-empty">The tree is empty.</p>
          )}
          <button
            type="button"
            className="add-root-btn"
            onClick={() => addNode(null, "folder")}
          >
            <FolderPlusIcon size={16} />
            Add folder
          </button>
        </section>

        <button
          type="button"
          className="send-btn"
          onClick={send}
          disabled={total === 0}
        >
          <SendIcon size={16} />
          {sent ? "Sent!" : `Send ${total} Item${total === 1 ? "" : "s"}`}
        </button>
      </div>

      <section className="panel right-panel">
        <h2 className="right-title">Checked Items</h2>
        <pre className="json-area">{JSON.stringify(json, null, 2)}</pre>
      </section>
    </div>
  );
}
