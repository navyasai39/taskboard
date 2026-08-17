import { useEffect, useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import "./App.css";

function TaskCard({
  item,
  editingId,
  editText,
  setEditText,
  startEditing,
  saveEdit,
  deleteTask,
}) {
  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({
      id: item.id,
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`task-card ${item.priority.toLowerCase()}`}
    >
      {editingId === item.id ? (
        <>
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />

          <button onClick={() => saveEdit(item.id)}>
            Save
          </button>
        </>
      ) : (
        <>
          <strong>{item.title}</strong>

          <p>Priority: {item.priority}</p>

          <button onClick={() => startEditing(item)}>
            Edit
          </button>

          <button onClick={() => deleteTask(item.id)}>
            Delete
          </button>
        </>
      )}
    </div>
  );
}

function Column({
  title,
  status,
  tasks,
  editingId,
  editText,
  setEditText,
  startEditing,
  saveEdit,
  deleteTask,
}) {
  const { setNodeRef } = useDroppable({
    id: status,
  });

  return (
    <div ref={setNodeRef} className="column">
      <h2>{title}</h2>

      {tasks.map((item) => (
        <TaskCard
          key={item.id}
          item={item}
          editingId={editingId}
          editText={editText}
          setEditText={setEditText}
          startEditing={startEditing}
          saveEdit={saveEdit}
          deleteTask={deleteTask}
        />
      ))}
    </div>
  );
}

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [search, setSearch] = useState("");

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");

    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (task.trim() === "") return;

    const newTask = {
      id: Date.now(),
      title: task,
      status: "todo",
      priority: priority,
    };

    setTasks([...tasks, newTask]);

    setTask("");
    setPriority("Medium");
  };

  const deleteTask = (id) => {
    setTasks(
      tasks.filter((item) => item.id !== id)
    );
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditText(item.title);
  };

  const saveEdit = (id) => {
    if (editText.trim() === "") return;

    setTasks(
      tasks.map((item) =>
        item.id === id
          ? { ...item, title: editText }
          : item
      )
    );

    setEditingId(null);
    setEditText("");
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over) return;

    const newStatus = over.id;

    if (
      newStatus !== "todo" &&
      newStatus !== "in-progress" &&
      newStatus !== "done"
    ) {
      return;
    }

    setTasks(
      tasks.map((item) =>
        item.id === active.id
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  const filteredTasks = tasks.filter((item) =>
    item.title
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="app">

        <h1>Task Management Board</h1>

        {/* Search */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        {/* Add Task */}
        <div className="task-input">

          <input
            type="text"
            placeholder="Enter a task"
            value={task}
            onChange={(e) =>
              setTask(e.target.value)
            }
          />

          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value)
            }
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <button onClick={addTask}>
            Add Task
          </button>

        </div>

        {/* Board */}
        <div className="board">

          <Column
            title="To Do"
            status="todo"
            tasks={filteredTasks.filter(
              (item) => item.status === "todo"
            )}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            startEditing={startEditing}
            saveEdit={saveEdit}
            deleteTask={deleteTask}
          />

          <Column
            title="In Progress"
            status="in-progress"
            tasks={filteredTasks.filter(
              (item) => item.status === "in-progress"
            )}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            startEditing={startEditing}
            saveEdit={saveEdit}
            deleteTask={deleteTask}
          />

          <Column
            title="Done"
            status="done"
            tasks={filteredTasks.filter(
              (item) => item.status === "done"
            )}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            startEditing={startEditing}
            saveEdit={saveEdit}
            deleteTask={deleteTask}
          />

        </div>
      </div>
    </DndContext>
  );
}

export default App;