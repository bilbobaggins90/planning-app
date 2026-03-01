"use server";

import { revalidatePath } from "next/cache";
import { db, initDb } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

function ensureDb() {
  initDb();
}

export async function getTodayTasks(date: string) {
  ensureDb();
  return db.query.tasks.findMany({
    where: eq(tasks.dueDate, date),
    orderBy: (t, { asc }) => [asc(t.position)],
  });
}

export async function getAllTasks() {
  ensureDb();
  return db.query.tasks.findMany({
    orderBy: (t, { asc }) => [asc(t.createdAt)],
  });
}

export async function createTask(data: {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: "low" | "medium" | "high";
  goalId?: number;
}) {
  ensureDb();
  await db.insert(tasks).values({
    title: data.title,
    description: data.description,
    dueDate: data.dueDate,
    priority: data.priority ?? "medium",
    goalId: data.goalId,
    position: Date.now(),
  });
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/goals");
}

export async function toggleTask(id: number) {
  ensureDb();
  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
  if (!task) return;
  const newStatus = task.status === "done" ? "todo" : "done";
  await db.update(tasks).set({ status: newStatus }).where(eq(tasks.id, id));
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/goals");
}

export async function deleteTask(id: number) {
  ensureDb();
  await db.delete(tasks).where(eq(tasks.id, id));
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/goals");
}

export async function getWeekTasks(dates: string[]) {
  ensureDb();
  if (!dates.length) return [];
  return db.query.tasks.findMany({
    orderBy: (t, { asc }) => [asc(t.position)],
  });
}
