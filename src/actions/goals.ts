"use server";

import { revalidatePath } from "next/cache";
import { db, initDb } from "@/db";
import { goals, tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

function ensureDb() {
  initDb();
}

export async function getGoals() {
  ensureDb();
  return db.query.goals.findMany({
    orderBy: (g, { asc }) => [asc(g.createdAt)],
  });
}

export async function getGoalWithTasks(id: number) {
  ensureDb();
  const goal = await db.query.goals.findFirst({ where: eq(goals.id, id) });
  if (!goal) return null;
  const goalTasks = await db.query.tasks.findMany({
    where: eq(tasks.goalId, id),
    orderBy: (t, { asc }) => [asc(t.position)],
  });
  return { ...goal, tasks: goalTasks };
}

export async function createGoal(data: {
  title: string;
  description?: string;
  targetDate?: string;
}) {
  ensureDb();
  await db.insert(goals).values({
    title: data.title,
    description: data.description,
    targetDate: data.targetDate,
  });
  revalidatePath("/goals");
}

export async function updateGoalStatus(
  id: number,
  status: "active" | "completed" | "paused"
) {
  ensureDb();
  await db.update(goals).set({ status }).where(eq(goals.id, id));
  revalidatePath("/goals");
}

export async function deleteGoal(id: number) {
  ensureDb();
  await db.delete(goals).where(eq(goals.id, id));
  revalidatePath("/goals");
}
