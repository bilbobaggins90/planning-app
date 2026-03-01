import { getTodayTasks, createTask, toggleTask, deleteTask } from "@/actions/tasks";

function getToday() {
  return new Date().toISOString().split("T")[0];
}

export default async function TodayPage() {
  const today = getToday();
  const tasks = await getTodayTasks(today);
  const done = tasks.filter((t) => t.status === "done").length;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>
          Today
        </h1>
        <p style={{ color: "var(--muted)", marginTop: "4px" }}>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
          {tasks.length > 0 && (
            <span style={{ marginLeft: "12px" }}>
              · {done}/{tasks.length} done
            </span>
          )}
        </p>
      </div>

      {/* Add task form */}
      <form
        action={async (formData: FormData) => {
          "use server";
          const title = formData.get("title") as string;
          if (!title?.trim()) return;
          await createTask({ title: title.trim(), dueDate: getToday() });
        }}
        style={{ display: "flex", gap: "8px", marginBottom: "24px" }}
      >
        <input
          name="title"
          placeholder="Add a task for today..."
          autoComplete="off"
          style={{
            flex: 1,
            padding: "10px 14px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            background: "var(--card)",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "10px 20px",
            background: "var(--accent)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Add
        </button>
      </form>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div
          style={{
            background: "var(--border)",
            borderRadius: "99px",
            height: "6px",
            marginBottom: "24px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: "var(--accent)",
              height: "100%",
              width: `${Math.round((done / tasks.length) * 100)}%`,
              transition: "width 0.3s ease",
              borderRadius: "99px",
            }}
          />
        </div>
      )}

      {/* Task list */}
      {tasks.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "64px 0",
            color: "var(--muted)",
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🌅</div>
          <p style={{ fontSize: "16px" }}>No tasks yet. Add something above!</p>
        </div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
          {tasks.map((task) => (
            <li
              key={task.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 16px",
                background: "var(--card)",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                opacity: task.status === "done" ? 0.6 : 1,
              }}
            >
              {/* Toggle checkbox */}
              <form
                action={async () => {
                  "use server";
                  await toggleTask(task.id);
                }}
              >
                <button
                  type="submit"
                  style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    border: task.status === "done" ? "none" : "2px solid #cbd5e1",
                    background: task.status === "done" ? "var(--accent)" : "transparent",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  title="Toggle complete"
                >
                  {task.status === "done" ? "✓" : ""}
                </button>
              </form>

              {/* Title */}
              <span
                style={{
                  flex: 1,
                  fontSize: "14px",
                  textDecoration: task.status === "done" ? "line-through" : "none",
                  color: task.status === "done" ? "var(--muted)" : "inherit",
                }}
              >
                {task.title}
              </span>

              {/* Priority badge */}
              <span
                style={{
                  fontSize: "11px",
                  padding: "2px 8px",
                  borderRadius: "99px",
                  background:
                    task.priority === "high"
                      ? "#fee2e2"
                      : task.priority === "medium"
                      ? "#fef9c3"
                      : "#f0fdf4",
                  color:
                    task.priority === "high"
                      ? "#dc2626"
                      : task.priority === "medium"
                      ? "#ca8a04"
                      : "#16a34a",
                }}
              >
                {task.priority}
              </span>

              {/* Delete */}
              <form
                action={async () => {
                  "use server";
                  await deleteTask(task.id);
                }}
              >
                <button
                  type="submit"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    cursor: "pointer",
                    fontSize: "16px",
                    padding: "0 4px",
                  }}
                  title="Delete task"
                >
                  ×
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {/* Completed section summary */}
      {done > 0 && done === tasks.length && (
        <div
          style={{
            textAlign: "center",
            marginTop: "32px",
            padding: "24px",
            background: "#f0fdf4",
            borderRadius: "12px",
            border: "1px solid #bbf7d0",
          }}
        >
          <div style={{ fontSize: "32px" }}>🎉</div>
          <p style={{ margin: "8px 0 0", color: "#15803d", fontWeight: 600 }}>
            All done! Great work today.
          </p>
        </div>
      )}
    </div>
  );
}
