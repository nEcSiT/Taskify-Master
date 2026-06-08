import { useListTasks } from "@workspace/api-client-react";
import { TaskList } from "@/components/task/task-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";

export default function TrashPage() {
  const { data: tasks, isLoading } = useListTasks({ includeDeleted: true });

  // Filter client-side to ensure we only show deleted tasks since API might return all if includeDeleted=true doesn't filter
  const deletedTasks = tasks?.filter(t => t.isDeleted) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground text-destructive">Trash</h1>
        <p className="text-muted-foreground mt-1">Manage deleted tasks. They can be restored or permanently removed.</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(3).fill(0).map((_, i) => (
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
      ) : deletedTasks.length > 0 ? (
        <div>
          <div className="mb-4 text-sm text-muted-foreground font-medium">
            {deletedTasks.length} task{deletedTasks.length !== 1 ? 's' : ''} in trash
          </div>
          <TaskList tasks={deletedTasks} showActions={true} />
        </div>
      ) : (
        <div className="py-24 text-center flex flex-col items-center justify-center bg-card rounded-xl border border-dashed shadow-sm">
          <Trash2 className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-medium text-foreground">Trash is empty</h3>
          <p className="text-muted-foreground mt-2 max-w-sm">
            Deleted tasks will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
