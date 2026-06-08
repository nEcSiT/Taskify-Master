import { useState } from "react";
import { useListTasks, ListTasksStatus, ListTasksPriority, ListTasksSortBy } from "@workspace/api-client-react";
import { TaskList } from "@/components/task/task-card";
import { TaskDialog } from "@/components/task/task-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, SlidersHorizontal, ListTodo } from "lucide-react";

export default function TasksPage() {
  const [status, setStatus] = useState<ListTasksStatus | "all">("all");
  const [priority, setPriority] = useState<ListTasksPriority | "all">("all");
  const [sortBy, setSortBy] = useState<ListTasksSortBy>("due_date");

  const { data: tasks, isLoading } = useListTasks({
    status: status === "all" ? undefined : status,
    priority: priority === "all" ? undefined : priority,
    sortBy: sortBy,
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage and organize your work.</p>
        </div>
        <TaskDialog>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </TaskDialog>
      </div>

      <div className="bg-card p-4 rounded-xl border border-border shadow-sm flex flex-col sm:flex-row flex-wrap gap-4 items-end sm:items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mr-2">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </div>
        
        <div className="w-full sm:w-40 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Status</label>
          <Select value={status} onValueChange={(v) => setStatus(v as ListTasksStatus | "all")}>
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-40 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Priority</label>
          <Select value={priority} onValueChange={(v) => setPriority(v as ListTasksPriority | "all")}>
            <SelectTrigger>
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-48 space-y-1.5 sm:ml-auto">
          <label className="text-xs font-medium text-muted-foreground ml-1">Sort by</label>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as ListTasksSortBy)}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="due_date">Due Date</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="p-5 rounded-xl border bg-card shadow-sm space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <div className="pt-4 border-t flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : tasks && tasks.length > 0 ? (
        <div>
          <div className="mb-4 text-sm text-muted-foreground font-medium">
            Showing {tasks.length} task{tasks.length !== 1 ? 's' : ''}
          </div>
          <TaskList tasks={tasks} />
        </div>
      ) : (
        <div className="py-24 text-center flex flex-col items-center justify-center bg-card rounded-xl border border-dashed shadow-sm">
          <ListTodo className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-medium text-foreground">No tasks found</h3>
          <p className="text-muted-foreground mt-2 max-w-sm">
            {status !== "all" || priority !== "all" 
              ? "Try adjusting your filters to find what you're looking for."
              : "You don't have any tasks yet. Create one to get started."}
          </p>
          {status === "all" && priority === "all" && (
            <TaskDialog>
              <Button className="mt-6">Create your first task</Button>
            </TaskDialog>
          )}
        </div>
      )}
    </div>
  );
}
