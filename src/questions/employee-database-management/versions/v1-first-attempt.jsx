import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import employeeList from "./data.json";

/* ---------- constants & helpers ---------- */
const PAGE_SIZE = 5;
const THEME_KEY = "theme";

const FIELDS = [
  ["avatar", "Image URL", "text"],
  ["firstName", "First name", "text"],
  ["lastName", "Last name", "text"],
  ["email", "Email", "email"],
  ["contactNumber", "Phone number", "tel"],
  ["dob", "Date of birth", "date"],
  ["salary", "Salary", "number"],
  ["address", "Address", "text"],
];
const REQUIRED = ["firstName", "lastName", "email"];
const EMPTY_FORM = Object.fromEntries(FIELDS.map(([name]) => [name, ""]));

const getInitialTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const ageFromDob = (dob) => {
  const d = new Date(dob);
  if (!dob || isNaN(d)) return "";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
};

/* ---------- Modal (portal, Esc + backdrop close) ---------- */
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Pagination ---------- */
function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pager">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}>
        Prev
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          className={p === page ? "active" : ""}
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [employees, setEmployees] = useState(employeeList);
  const [selectedId, setSelectedId] = useState(null); // id, not object: never stale
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  /* ---------- ALTERNATIVE: load employees from an API instead of data.json ----------
   * 1. Remove `import employeeList from "./data.json";`
   * 2. Start with an empty list:   const [employees, setEmployees] = useState([]);
   * 3. Track request status:
   *      const [loading, setLoading] = useState(true);
   *      const [error, setError] = useState(null);
   * 4. Use ONE of the effects below.
   * 5. In the JSX, before the list:
   *      if (loading) return <p>Loading…</p>;
   *      if (error) return <p className="danger">Error: {error}</p>;
   */

  // const API_URL = "https://example.com/api/employees";

  /* ----- Option A: fetch (built into the browser) ----- */
  // useEffect(() => {
  //   const controller = new AbortController(); // cancels the request if the component unmounts
  //
  //   const loadEmployees = async () => {
  //     try {
  //       setLoading(true);
  //       const res = await fetch(API_URL, { signal: controller.signal });
  //       // fetch does NOT throw on 404/500, so check res.ok yourself
  //       if (!res.ok) throw new Error(`HTTP ${res.status}`);
  //       const data = await res.json(); // body must be parsed manually
  //       setEmployees(data);
  //       setError(null);
  //     } catch (err) {
  //       if (err.name !== "AbortError") setError(err.message); // ignore our own cancel
  //     } finally {
  //       if (!controller.signal.aborted) setLoading(false);
  //     }
  //   };
  //
  //   loadEmployees();
  //   return () => controller.abort(); // cleanup (also handles StrictMode double-run)
  // }, []); // [] = run once on mount

  /* ----- Option B: axios (npm install axios, then `import axios from "axios";`) ----- */
  // useEffect(() => {
  //   const controller = new AbortController();
  //
  //   const loadEmployees = async () => {
  //     try {
  //       setLoading(true);
  //       // axios parses JSON for you and THROWS on non-2xx status codes
  //       const { data } = await axios.get(API_URL, { signal: controller.signal });
  //       setEmployees(data);
  //       setError(null);
  //     } catch (err) {
  //       if (!axios.isCancel(err)) setError(err.message);
  //     } finally {
  //       if (!controller.signal.aborted) setLoading(false);
  //     }
  //   };
  //
  //   loadEmployees();
  //   return () => controller.abort();
  // }, []);

  /* ----- Optional: keep the server in sync on add/delete ----- */
  // fetch:
  //   await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  //   const res = await fetch(API_URL, {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" }, // must set manually
  //     body: JSON.stringify(newEmployee),                // must stringify manually
  //   });
  //   const saved = await res.json(); // use the server's version (it has the real id)
  //
  // axios:
  //   await axios.delete(`${API_URL}/${id}`);
  //   const { data: saved } = await axios.post(API_URL, newEmployee); // JSON handled for you

  // derived values: no extra state to keep in sync
  const totalPages = Math.max(1, Math.ceil(employees.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages); // deleting the last row on a page can't strand you
  const visible = employees.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const selected = employees.find((e) => e.id === selectedId);

  const handleDelete = (e, id) => {
    e.stopPropagation(); // don't also select the row
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    if (id === selectedId) setSelectedId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const closeModal = () => {
    setOpenModal(false);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const employee = {
      ...form,
      id: crypto.randomUUID(),
      age: ageFromDob(form.dob),
      salary: Number(form.salary) || 0,
    };
    setEmployees((prev) => [employee, ...prev]);
    setSelectedId(employee.id);
    setPage(1);
    closeModal();
  };

  return (
    <>
      <style>{css}</style>
      <main className="app">
        <header className="header">
          <h1>Employee Database Management</h1>
          <div className="header-actions">
            <button
              role="switch"
              aria-checked={theme === "dark"}
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <button className="primary" onClick={() => setOpenModal(true)}>
              Add Employee
            </button>
          </div>
        </header>

        <div className="panes">
          <section className="card">
            <h2>Employee List ({employees.length})</h2>
            {visible.length === 0 && (
              <p className="muted">No employees. Add one.</p>
            )}
            {visible.map((emp) => (
              <div
                key={emp.id}
                className={`row ${emp.id === selectedId ? "selected" : ""}`}
                onClick={() => setSelectedId(emp.id)}
              >
                <span>
                  {emp.firstName} {emp.lastName}
                </span>
                <button
                  className="danger"
                  onClick={(e) => handleDelete(e, emp.id)}
                  aria-label={`Delete ${emp.firstName}`}
                >
                  ✕
                </button>
              </div>
            ))}
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onChange={setPage}
            />
          </section>

          <section className="card">
            <h2>Employee Information</h2>
            {!selected ? (
              <p className="muted">Please select an employee from the list.</p>
            ) : (
              <div className="details">
                {selected.avatar && (
                  <img src={selected.avatar} alt="" className="avatar" />
                )}
                <h3>
                  {selected.firstName} {selected.lastName}
                </h3>
                <p>Email: {selected.email}</p>
                <p>Contact: {selected.contactNumber}</p>
                <p>Age: {selected.age}</p>
                {selected.dob && <p>DOB: {selected.dob}</p>}
                <p>Salary: {Number(selected.salary).toLocaleString("en-IN")}</p>
                <p>Address: {selected.address}</p>
              </div>
            )}
          </section>
        </div>

        {openModal && (
          <Modal title="Add Employee" onClose={closeModal}>
            <form onSubmit={handleSubmit}>
              {FIELDS.map(([name, label, type]) => (
                <label key={name}>
                  {label}
                  <input
                    type={type}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    required={REQUIRED.includes(name)}
                  />
                </label>
              ))}
              <div className="form-actions">
                <button type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  Save
                </button>
              </div>
            </form>
          </Modal>
        )}
      </main>
    </>
  );
}

/* ---------- minimal CSS ---------- */
const css = `
  :root, [data-theme="light"] {
    --bg: #f3f4f6;
    --surface: #fff;
    --text: #1f2937;
    --muted: #64748b;
    --border: #e5e7eb;
    --border-strong: #cbd5e1;
    --hover: #f1f5f9;
    --accent: #4f46e5;
    --accent-soft: #eef2ff;
    --danger: #b91c1c;
    --overlay: rgba(15, 23, 42, .45);
    color-scheme: light;
  }

  [data-theme="dark"] {
    --bg: #0f172a;
    --surface: #1e293b;
    --text: #e2e8f0;
    --muted: #94a3b8;
    --border: #334155;
    --border-strong: #475569;
    --hover: #273449;
    --accent: #818cf8;
    --accent-soft: #2a3358;
    --danger: #f87171;
    --overlay: rgba(0, 0, 0, .6);
    color-scheme: dark;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font: 15px/1.4 system-ui, sans-serif;
    color: var(--text);
    background: var(--bg);
    transition: background .2s, color .2s;
  }

  .app {
    max-width: 960px;
    margin: 0 auto;
    padding: 16px;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .header h1 {
    font-size: 1.3rem;
  }

  .header-actions {
    display: flex;
    gap: 8px;
  }

  .panes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: start;
  }

  @media (max-width: 700px) {
    .panes {
      grid-template-columns: 1fr;
    }
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 16px;
  }

  .card h2 {
    margin: 0 0 12px;
    font-size: 1.05rem;
  }

  .muted {
    color: var(--muted);
  }

  button {
    padding: 5px 12px;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: var(--hover);
  }

  button:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  button:focus-visible, input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  .primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  .primary:hover:not(:disabled) {
    background: var(--accent);
    filter: brightness(1.1);
  }

  .danger {
    color: var(--danger);
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 10px;
    margin-bottom: 6px;
    border: 1px solid var(--border);
    border-radius: 6px;
    cursor: pointer;
  }

  .row:hover {
    background: var(--hover);
  }

  .row.selected {
    border-color: var(--accent);
    background: var(--accent-soft);
  }

  .pager {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 12px;
  }

  .pager .active {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  .details h3 {
    margin: 8px 0;
  }

  .details p {
    margin: 4px 0;
  }

  .avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
  }

  .overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay);
    display: grid;
    place-items: center;
    padding: 16px;
  }

  .modal {
    width: min(440px, 100%);
    max-height: 90vh;
    overflow: auto;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 16px;
  }

  .modal-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .modal-head h3 {
    margin: 0;
  }

  form label {
    display: block;
    margin-top: 10px;
    font-size: 13px;
    color: var(--muted);
  }

  form input {
    display: block;
    width: 100%;
    margin-top: 4px;
    padding: 6px 10px;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
  }

  @media (prefers-reduced-motion: reduce) {
    body {
      transition: none;
    }
  }
`;
