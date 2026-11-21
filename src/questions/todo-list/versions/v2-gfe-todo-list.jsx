import { useState } from "react";
import "./v2-gfe-todo-list.css";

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

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState("");

  return (
    <div className="todo">
      <h1 className="todo__title">Todo List</h1>
      {/* Use a form instead. */}
      <form
        className="todo__form"
        onSubmit={(event) => {
          // Listen to onSubmit events so that it works for both "Enter" key and
          // click of the submit <button>.
          event.preventDefault();
          // Trim the field and don't add to the list if it's empty.
          if (newTask.trim() === "") {
            return;
          }

          // Trim the value before adding it to the tasks.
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
          placeholder="Add your task"
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
        />
        <button className="todo__submit">Submit</button>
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
                className="todo__delete"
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
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
