import { Router, type IRouter } from "express";
import { eq, and, gte, isNotNull } from "drizzle-orm";
import { db, tasksTable } from "@workspace/db";
import { GetUpcomingDeadlinesQueryParams, GetRecentTasksQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId;

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.userId, userId), eq(tasksTable.isDeleted, false)));

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const cancelled = tasks.filter((t) => t.status === "cancelled").length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  res.json({ total, pending, inProgress, completed, cancelled, completionRate });
});

router.get("/dashboard/upcoming", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetUpcomingDeadlinesQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? Number(parsed.data.limit) : 5;

  const userId = req.userId;
  const today = new Date().toISOString().split("T")[0];

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(
      and(
        eq(tasksTable.userId, userId),
        eq(tasksTable.isDeleted, false),
        isNotNull(tasksTable.dueDate),
        gte(tasksTable.dueDate, today),
      )
    );

  const sorted = tasks
    .filter((t) => t.status !== "completed" && t.status !== "cancelled")
    .sort((a, b) => {
      if (!a.dueDate || !b.dueDate) return 0;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    })
    .slice(0, limit);

  res.json(sorted);
});

router.get("/dashboard/recent", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetRecentTasksQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? Number(parsed.data.limit) : 5;

  const userId = req.userId;

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.userId, userId), eq(tasksTable.isDeleted, false)));

  const sorted = tasks
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, limit);

  res.json(sorted);
});

export default router;
