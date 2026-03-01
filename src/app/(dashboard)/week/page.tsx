import { getWeekTasks } from "@/actions/tasks";
import { createTask } from "@/actions/tasks";

function getWeekDays(): { date: string; label: string; short: string; isToday: boolean }[] {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  // Start from Monday of current week
  const dayOfWeek = today.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    days.push({
      date: dateStr,
      label: d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }),
      short: d.toLocaleDateString("en-US", { weekday: "short" }),
      isToday: dateStr === todayStr,
    });
  }
  return days;
}

export default async function WeekPage() {
  const weekDays = getWeekDays();
  const dates = weekDays.map((d) => d.date);
  const allTasks = await getWeekTasks(dates);

  const tasksByDay = weekDays.map((day) => ({
    ...day,
    tasks: allTasks.filter((t) => t.dueDate === day.date),
  }));

  const totalTasks = allTasks.length;
  const doneTasks = allTasks.filter((t) => t.status === "done").length;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>This Week</h1>
        <p style={{ color: "var(--muted)", marginTop: "4px" }}>
          {weekDays[0].label.split(",")[0] !== weekDays[0].label
            ? `${weekDays[0].label} — ${weekDays[6].label}`
            : `Week of ${weekDays[0].label}`}
          {totalTasks > 0 && (
            <span style={{ marginLeft: "12px" }}>
              · {doneTasks}/{totalTasks} done
            </span>
          )}
        </p>
      </div>

      {/* 7-day grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "12px",
        }}
      >
        {tasksByDay.map((day) => {
          const done = day.tasks.filter((t) => t.status === "done").length;
          return (
            <div key={day.date}>
              {/* Day header */}
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px 8px 0 0",
                  background: day.isToday ? "var(--accent)" : "#f1f5f9",
                  color: day.isToday ? "#fff" : "var(--muted)",
                  marginBottom: "8px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase" }}>
                  {day.short}
                </div>
                <div style={{ fontSize: "18px", fontWeight: 700 }}>
                  {new Date(day.date + "T12:00:00").getDate()}
                </div>
                {day.tasks.length > 0 && (
                  <div style={{ fontSize: "10px", opacity: 0.8, marginTop: "2px" }}>
                    {done}/{day.tasks.length}
                  </div>
                )}
              </div>

              {/* Tasks for this day */}
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {day.tasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      padding: "8px 10px",
                      background: task.status === "done" ? "#f0fdf4" : "var(--card)",
                      border: `1px solid ${task.status === "done" ? "#bbf7d0" : "var(--border)"}`,
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: task.status === "done" ? "#15803d" : "var(--foreground)",
                      textDecoration: task.status === "done" ? "line-through" : "none",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={task.title}
                  >
                    {task.status === "done" ? "✓ " : ""}{task.title}
                  </div>
                ))}

                {/* Quick add for this day */}
                <form
                  action={async (formData: FormData) => {
                    "use server";
                    const title = formData.get("title") as string;
                    if (!title?.trim()) return;
                    await createTask({ title: title.trim(), dueDate: day.date });
                  }}
                >
                  <input
                    name="title"
                    placeholder="+ Add"
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      border: "1px dashed #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "11px",
                      background: "transparent",
                      color: "var(--muted)",
                      outline: "none",
                      cursor: "text",
                    }}
                  />
                </form>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {totalTasks === 0 && (
        <div style={{ textAlign: "center", marginTop: "64px", color: "var(--muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📅</div>
          <p style={{ fontSize: "16px" }}>No tasks this week. Add tasks in the Today view or click &quot;+ Add&quot; in any day column.</p>
        </div>
      )}
    </div>
  );
}
