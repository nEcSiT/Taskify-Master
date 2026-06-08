import { Router, type IRouter } from "express";
import { eq, and, desc, asc, isNull, isNotNull } from "drizzle-orm";
import { db, tasksTable } from "@workspace/db";
import {
  ListTasksQueryParams,
  CreateTaskBody,
  GetTaskParams,
  UpdateTaskBody,
  UpdateTaskParams,
  DeleteTaskParams,
  RestoreTaskParams,
  PermanentlyDeleteTaskParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/tasks", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status, priority, sortBy, includeDeleted } = parsed.data;
  const userId = req.userId;

  const conditions = [eq(tasksTable.userId, userId)];

  if (!includeDeleted) {
    conditions.push(eq(tasksTable.isDeleted, false));
  } else {
    conditions.push(eq(tasksTable.isDeleted, true));
  }

  if (status) {
    conditions.push(eq(tasksTable.status, status as typeof tasksTable.status.dataType));
  }

  if (priority) {
    conditions.push(eq(tasksTable.priority, priority as typeof tasksTable.priority.dataType));
  }

  let query = db.select().from(tasksTable).where(and(...conditions));

  const tasks = await query;

  let sorted = tasks;
  if (sortBy === "oldest") {
    sorted = tasks.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (sortBy === "due_date") {
    sorted = tasks.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  } else if (sortBy === "priority") {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    sorted = tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  } else {
    sorted = tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json(sorted);
});

router.post("/tasks", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, status, priority, dueDate } = parsed.data;

  const [task] = await db.insert(tasksTable).values({
    userId: req.userId,
    title,
    description: description ?? null,
    status: (status ?? "pending") as "pending" | "in_progress" | "completed" | "cancelled",
    priority: (priority ?? "medium") as "low" | "medium" | "high",
    dueDate: dueDate ?? null,
    completedAt: status === "completed" ? new Date() : null,
  }).returning();

  res.status(201).json(task);
});

router.get("/tasks/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.userId)));

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.patch("/tasks/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, status, priority, dueDate } = parsed.data;

  const updateData: Record<string, unknown> = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (priority !== undefined) updateData.priority = priority;
  if (dueDate !== undefined) updateData.dueDate = dueDate;

  if (status !== undefined) {
    updateData.status = status;
    if (status === "completed") {
      updateData.completedAt = new Date();
    } else {
      updateData.completedAt = null;
    }
  }

  const [task] = await db
    .update(tasksTable)
    .set(updateData)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.userId)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.delete("/tasks/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .update(tasksTable)
    .set({ isDeleted: true, deletedAt: new Date() })
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.userId), eq(tasksTable.isDeleted, false)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.post("/tasks/:id/restore", requireAuth, async (req, res): Promise<void> => {
  const params = RestoreTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .update(tasksTable)
    .set({ isDeleted: false, deletedAt: null })
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.userId), eq(tasksTable.isDeleted, true)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.delete("/tasks/:id/permanent", requireAuth, async (req, res): Promise<void> => {
  const params = PermanentlyDeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .delete(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.userId)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
