import { getHabits, getHabitLogsForDates, createHabit, toggleHabitLog, deleteHabit } from "@/actions/habits";

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function computeStreak(logs: { date: string; completed: boolean }[]): number {
  const completedDates = new Set(
    logs.filter((l) => l.completed).map((l) => l.date)
  );
  let streak = 0;
  const checkDate = new Date();
  while (true) {
    const dateStr = checkDate.toISOString().split("T")[0];
    if (completedDates.has(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export default async function HabitsPage() {
  const habits = await getHabits();
  const days = getLast7Days();
  const today = getToday();
  const allLogs = await getHabitLogsForDates(days);

  const shortDay = (d: string) => {
    const date = new Date(d + "T12:00:00");
    return date.toLocaleDateString("en-US", { weekday: "short" }).charAt(0);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>Habits</h1>
        <p style={{ color: "var(--muted)", marginTop: "4px" }}>
          Track your daily habits and build streaks
        </p>
      </div>

      {/* Add habit form */}
      <form
        action={async (formData: FormData) => {
          "use server";
          const title = formData.get("title") as string;
          const frequency = formData.get("frequency") as "daily" | "weekdays" | "weekly";
          if (!title?.trim()) return;
          await createHabit({ title: title.trim(), frequency: frequency ?? "daily" });
        }}
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "32px",
          flexWrap: "wrap",
        }}
      >
        <input
          name="title"
          placeholder="Add a new habit..."
          autoComplete="off"
          style={{
            flex: 1,
            minWidth: "200px",
            padding: "10px 14px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            background: "var(--card)",
            outline: "none",
          }}
        />
        <select
          name="frequency"
          style={{
            padding: "10px 14px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            background: "var(--card)",
            outline: "none",
          }}
        >
          <option value="daily">Daily</option>
          <option value="weekdays">Weekdays</option>
          <option value="weekly">Weekly</option>
        </select>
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
          Add Habit
        </button>
      </form>

      {/* Habits tracker */}
      {habits.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "var(--muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔁</div>
          <p style={{ fontSize: "16px" }}>No habits yet. Add one to get started!</p>
        </div>
      ) : (
        <div
          style={{
            background: "var(--card)",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            overflow: "hidden",
          }}
        >
          {/* Day headers */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr repeat(7, 40px) 80px 40px",
              gap: "4px",
              padding: "12px 16px",
              borderBottom: "1px solid var(--border)",
              background: "#f8fafc",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase" }}>
              Habit
            </span>
            {days.map((d) => (
              <span
                key={d}
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: d === today ? "var(--accent)" : "var(--muted)",
                  textAlign: "center",
                  textTransform: "uppercase",
                }}
              >
                {shortDay(d)}
              </span>
            ))}
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", textAlign: "center" }}>
              Streak
            </span>
            <span />
          </div>

          {/* Habit rows */}
          {habits.map((habit) => {
            const habitLogs = allLogs.filter((l) => l.habitId === habit.id);
            const streak = computeStreak(habitLogs);

            return (
              <div
                key={habit.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr repeat(7, 40px) 80px 40px",
                  gap: "4px",
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--border)",
                  alignItems: "center",
                }}
              >
                {/* Habit name */}
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 500 }}>{habit.title}</div>
                  <div style={{ fontSize: "11px", color: "var(--muted)" }}>{habit.frequency}</div>
                </div>

                {/* Day toggles */}
                {days.map((d) => {
                  const log = habitLogs.find((l) => l.date === d);
                  const isCompleted = log?.completed ?? false;
                  return (
                    <form
                      key={d}
                      action={async () => {
                        "use server";
                        await toggleHabitLog(habit.id, d);
                      }}
                    >
                      <button
                        type="submit"
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "8px",
                          border: "none",
                          background: isCompleted ? "var(--accent)" : "#f1f5f9",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "14px",
                          margin: "0 auto",
                          transition: "background 0.15s",
                        }}
                        title={d}
                      >
                        {isCompleted ? "✓" : ""}
                      </button>
                    </form>
                  );
                })}

                {/* Streak */}
                <div style={{ textAlign: "center" }}>
                  {streak > 0 ? (
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "#f59e0b" }}>
                      🔥 {streak}d
                    </span>
                  ) : (
                    <span style={{ fontSize: "13px", color: "var(--muted)" }}>—</span>
                  )}
                </div>

                {/* Delete */}
                <form
                  action={async () => {
                    "use server";
                    await deleteHabit(habit.id);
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
                      padding: "0",
                      width: "100%",
                    }}
                    title="Delete habit"
                  >
                    ×
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
