import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

function StudyPlanner() {
  const [task, setTask] = useState("");
  const [subject, setSubject] = useState("General");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-tasks")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("study-tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask(e) {
    e.preventDefault();
    if (!task.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: task.trim(), subject, date, done: false }]);
    setTask("");
  }

  function toggleTask(id) {
    setTasks(tasks.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    ));
  }

  function deleteTask(id) {
    setTasks((items) => items.filter((item) => item.id !== id));
  }

  const completed = tasks.filter((item) => item.done).length;

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Study Planner</h1>
        <p>Organize your daily study tasks.</p>
      </div>

      <form className="planner-form" onSubmit={addTask}>
        <input placeholder="Enter your study task..." value={task} onChange={(e) => setTask(e.target.value)} />
        <select value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option>General</option>
          <option>Mathematics</option>
          <option>Science</option>
          <option>Computer Science</option>
          <option>Languages</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="primary-btn" type="submit"><Plus size={17} /> Add Task</button>
      </form>

      <div className="planner-summary">
        <div><strong>{tasks.length}</strong><span>Total tasks</span></div>
        <div><strong>{completed}</strong><span>Completed</span></div>
        <div><strong>{tasks.length - completed}</strong><span>Remaining</span></div>
      </div>

      <div className="content-card planner-card">
        <h2>My Study Tasks</h2>
        {tasks.map((item) => (
          <div className="task-row" key={item.id}>
            <input type="checkbox" checked={item.done} onChange={() => toggleTask(item.id)} />
            <div className="task-copy">
              <strong className={item.done ? "task-done" : ""}>{item.text}</strong>
              <span>{item.subject} · {item.date}</span>
            </div>
            <button type="button" onClick={() => deleteTask(item.id)} aria-label="Delete task"><Trash2 size={17} /></button>
          </div>
        ))}
        {tasks.length === 0 && <p>No tasks added yet.</p>}
      </div>
    </div>
  );
}

export default StudyPlanner;