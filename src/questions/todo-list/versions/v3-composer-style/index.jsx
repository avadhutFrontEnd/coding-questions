import { useEffect, useState } from "react";
import "./TodoList.css";

// Encapsulate the ID generation so that it can only
// be read and is protected from external modification.
const newID = (() => {
  let id = 0;
  return () => id++;
})();

const INITIAL_TASKS = [
  { id: newID(), label: "Walk the dog" },
  { id: newID(), label: "Water the plants" },
  { id: newID(), label: "Wash the dishes" },
];

// Page backgrounds; the CSS maps each id to a style via body[data-bg="..."].
const BACKGROUNDS = [
  { id: "gradient", label: "Gradient" },
  { id: "gray", label: "Gray" },
];

// Small inline icons (24x24, stroke-based).
const Icon = ({ d, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const PLUS = "M12 5v14M5 12h14";
const TRASH = "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6";

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState("");
  const [background, setBackground] = useState(BACKGROUNDS[0].id);

  // The background lives on <body>, so tag it with the chosen option.
  useEffect(() => {
    document.body.dataset.bg = background;
    return () => {
      delete document.body.dataset.bg;
    };
  }, [background]);

  const canAdd = newTask.trim() !== "";

  return (
    <>
      <div className="bg-switch" role="radiogroup" aria-label="Background">
        {BACKGROUNDS.map((bg) => (
          <button
            key={bg.id}
            type="button"
            role="radio"
            aria-checked={background === bg.id}
            className={`bg-switch__option${background === bg.id ? " is-selected" : ""}`}
            onClick={() => setBackground(bg.id)}
          >
            <span
              className={`bg-switch__swatch bg-switch__swatch--${bg.id}`}
              aria-hidden="true"
            />
            {bg.label}
          </button>
        ))}
      </div>

      <div className="App">
        <h1 className="todo__title">Todo List</h1>

        {/* Use a form so both "Enter" and the send button submit. */}
        <form
          className="todo__form"
          onSubmit={(event) => {
            event.preventDefault();
            // Trim the field and don't add to the list if it's empty.
            if (!canAdd) return;
            setTasks((prevTasks) => [
              ...prevTasks,
              { id: newID(), label: newTask.trim() },
            ]);
            // Clear the <input> field after successful submission.
            setNewTask("");
          }}
        >
          <input
            className="todo__input"
            aria-label="Add new task"
            type="text"
            placeholder="Add your task..."
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
          />
          <button type="submit" className="add-btn" disabled={!canAdd}>
            <Icon d={PLUS} size={18} />
            Add
          </button>
        </form>

        {/* Display an empty message when there are no tasks */}
        {tasks.length === 0 ? (
          <div className="todo__empty">No tasks added</div>
        ) : (
          <ul className="todo__list">
            {tasks.map(({ id, label }) => (
              <li key={id} className="todo__item">
                <span className="todo__label">{label}</span>
                <button
                  type="button"
                  className="delete-btn"
                  aria-label={`Delete "${label}"`}
                  onClick={() => {
                    // Add confirmation before destructive actions.
                    if (
                      window.confirm("Are you sure you want to delete the task?")
                    ) {
                      setTasks((prevTasks) =>
                        prevTasks.filter((task) => task.id !== id),
                      );
                    }
                  }}
                >
                  <Icon d={TRASH} size={16} />
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
