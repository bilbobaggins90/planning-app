"use server";

import { revalidatePath } from "next/cache";
import { db, initDb } from "@/db";
import { habits, habitLogs } from "@/db/schema";
import { eq, and } from "drizzle-orm";

function ensureDb() {
  initDb();
}

export async function getHabits() {
  ensureDb();
  return db.query.habits.findMany({
    orderBy: (h, { asc }) => [asc(h.createdAt)],
  });
}

export async function getHabitLogsForDates(dates: string[]) {
  ensureDb();
  if (!dates.length) return [];
  return db.query.habitLogs.findMany({
    orderBy: (l, { asc }) => [asc(l.date)],
  });
}

export async function createHabit(data: {
  title: string;
  description?: string;
  frequency?: "daily" | "weekdays" | "weekly";
  goalId?: number;
}) {
  ensureDb();
  await db.insert(habits).values({
    title: data.title,
    description: data.description,
    frequency: data.frequency ?? "daily",
    goalId: data.goalId,
  });
  revalidatePath("/habits");
}

export async function toggleHabitLog(habitId: number, date: string) {
  ensureDb();
  const existing = await db.query.habitLogs.findFirst({
    where: and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date)),
  });

  if (existing) {
    await db
      .update(habitLogs)
      .set({ completed: !existing.completed })
      .where(eq(habitLogs.id, existing.id));
  } else {
    await db.insert(habitLogs).values({
      habitId,
      date,
      completed: true,
    });
  }
  revalidatePath("/habits");
}

export async function deleteHabit(id: number) {
  ensureDb();
  await db.delete(habits).where(eq(habits.id, id));
  revalidatePath("/habits");
}

export async function getHabitStreak(habitId: number): Promise<number> {
  ensureDb();
  const logs = await db.query.habitLogs.findMany({
    where: and(eq(habitLogs.habitId, habitId), eq(habitLogs.completed, true)),
    orderBy: (l, { desc }) => [desc(l.date)],
  });

  if (!logs.length) return 0;

  let streak = 0;
  const today = new Date();
  let checkDate = new Date(today);

  for (const log of logs) {
    const logDate = new Date(log.date);
    const diffDays = Math.floor(
      (checkDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 1) {
      streak++;
      checkDate = logDate;
    } else {
      break;
    }
  }

  return streak;
}
