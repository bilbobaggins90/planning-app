import {
  getGoals,
  createGoal,
  updateGoalStatus,
  deleteGoal,
} from "@/actions/goals";
import { createTask } from "@/actions/tasks";

export default async function GoalsPage() {
  const goals = await getGoals();

  const statusColor = {
    active: { bg: "#eef2ff", text: "#4338ca" },
    completed: { bg: "#f0fdf4", text: "#15803d" },
    paused: { bg: "#f8fafc", text: "#64748b" },
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>Goals</h1>
        <p style={{ color: "var(--muted)", marginTop: "4px" }}>
          Set long-term goals and break them into tasks
        </p>
      </div>

      {/* Add goal form */}
      <form
        action={async (formData: FormData) => {
          "use server";
          const title = formData.get("title") as string;
          const description = formData.get("description") as string;
          const targetDate = formData.get("targetDate") as string;
          if (!title?.trim()) return;
          await createGoal({
            title: title.trim(),
            description: description?.trim() || undefined,
            targetDate: targetDate || undefined,
          });
        }}
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "32px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: "var(--muted)" }}>
          NEW GOAL
        </h3>
        <input
          name="title"
          placeholder="Goal title..."
          autoComplete="off"
          style={{
            padding: "10px 14px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            background: "#f8fafc",
            outline: "none",
          }}
        />
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            name="description"
            placeholder="Description (optional)"
            style={{
              flex: 1,
              padding: "10px 14px",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              fontSize: "14px",
              background: "#f8fafc",
              outline: "none",
            }}
          />
          <input
            name="targetDate"
            type="date"
            style={{
              padding: "10px 14px",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              fontSize: "14px",
              background: "#f8fafc",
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
              whiteSpace: "nowrap",
            }}
          >
            Add Goal
          </button>
        </div>
      </form>

      {/* Goals list */}
      {goals.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "var(--muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🎯</div>
          <p style={{ fontSize: "16px" }}>No goals yet. Add one above to get started!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {goals.map((goal) => {
            const colors = statusColor[goal.status];
            return (
              <div
                key={goal.id}
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              >
                {/* Goal header */}
                <div style={{ padding: "20px", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                        <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
                          {goal.title}
                        </h2>
                        <span
                          style={{
                            fontSize: "11px",
                            padding: "2px 8px",
                            borderRadius: "99px",
                            background: colors.bg,
                            color: colors.text,
                            fontWeight: 500,
                          }}
                        >
                          {goal.status}
                        </span>
                      </div>
                      {goal.description && (
                        <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)" }}>
                          {goal.description}
                        </p>
                      )}
                      {goal.targetDate && (
                        <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--muted)" }}>
                          🗓 Target: {new Date(goal.targetDate + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                        </p>
                      )}
                    </div>

                    {/* Status controls */}
                    <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                      {(["active", "paused", "completed"] as const).map((s) => (
                        <form
                          key={s}
                          action={async () => {
                            "use server";
                            await updateGoalStatus(goal.id, s);
                          }}
                        >
                          <button
                            type="submit"
                            disabled={goal.status === s}
                            style={{
                              fontSize: "11px",
                              padding: "4px 10px",
                              border: `1px solid ${goal.status === s ? "transparent" : "var(--border)"}`,
                              borderRadius: "6px",
                              background: goal.status === s ? colors.bg : "transparent",
                              color: goal.status === s ? colors.text : "var(--muted)",
                              cursor: goal.status === s ? "default" : "pointer",
                              fontWeight: goal.status === s ? 600 : 400,
                            }}
                          >
                            {s}
                          </button>
                        </form>
                      ))}
                      <form
                        action={async () => {
                          "use server";
                          await deleteGoal(goal.id);
                        }}
                      >
                        <button
                          type="submit"
                          style={{
                            background: "none",
                            border: "1px solid var(--border)",
                            color: "#94a3b8",
                            cursor: "pointer",
                            fontSize: "14px",
                            padding: "4px 8px",
                            borderRadius: "6px",
                          }}
                          title="Delete goal"
                        >
                          ×
                        </button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Quick add task for this goal */}
                <div style={{ padding: "12px 20px", background: "#f8fafc" }}>
                  <form
                    action={async (formData: FormData) => {
                      "use server";
                      const title = formData.get("taskTitle") as string;
                      if (!title?.trim()) return;
                      const today = new Date().toISOString().split("T")[0];
                      await createTask({
                        title: title.trim(),
                        goalId: goal.id,
                        dueDate: today,
                      });
                    }}
                    style={{ display: "flex", gap: "8px" }}
                  >
                    <input
                      name="taskTitle"
                      placeholder="Add a task to this goal..."
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        border: "1px solid var(--border)",
                        borderRadius: "6px",
                        fontSize: "13px",
                        background: "var(--card)",
                        outline: "none",
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: "8px 14px",
                        background: "var(--accent)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      + Task
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
