import { 
  Task, 
  useUpdateTask, 
  useDeleteTask, 
  useRestoreTask, 
  usePermanentlyDeleteTask,
  getListTasksQueryKey,
  getGetDashboardStatsQueryKey,
  getGetUpcomingDeadlinesQueryKey,
  getGetRecentTasksQueryKey
} from "@workspace/api-client-react";
import { format, isPast, parseISO } from "date-fns";
import { Calendar, MoreVertical, Trash2, Edit2, RotateCcw, XCircle, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { TaskStatusBadge, TaskPriorityBadge } from "./task-badges";
import { TaskDialog } from "./task-dialog";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  showActions?: boolean;
}

export function TaskCard({ task, compact = false, showActions = true }: TaskCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [permanentDeleteOpen, setPermanentDeleteOpen] = useState(false);
  
  const queryClient = useQueryClient();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const restoreTask = useRestoreTask();
  const permanentlyDeleteTask = usePermanentlyDeleteTask();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetUpcomingDeadlinesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetRecentTasksQueryKey() });
  };

  const handleStatusChange = (status: Task['status']) => {
    updateTask.mutate({ id: task.id, data: { status } }, {
      onSuccess: () => {
        toast.success(`Task marked as ${status.replace('_', ' ')}`);
        invalidateQueries();
      },
      onError: () => toast.error("Failed to update status")
    });
  };

  const handleDelete = () => {
    deleteTask.mutate({ id: task.id }, {
      onSuccess: () => {
        toast.success("Task moved to trash");
        invalidateQueries();
        setDeleteOpen(false);
      },
      onError: () => toast.error("Failed to delete task")
    });
  };

  const handleRestore = () => {
    restoreTask.mutate({ id: task.id }, {
      onSuccess: () => {
        toast.success("Task restored");
        invalidateQueries();
      },
      onError: () => toast.error("Failed to restore task")
    });
  };

  const handlePermanentDelete = () => {
    permanentlyDeleteTask.mutate({ id: task.id }, {
      onSuccess: () => {
        toast.success("Task permanently deleted");
        invalidateQueries();
        setPermanentDeleteOpen(false);
      },
      onError: () => toast.error("Failed to delete task permanently")
    });
  };

  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== 'completed' && task.status !== 'cancelled';

  if (compact) {
    return (
      <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors border-b border-border last:border-0 group">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className={cn(
            "w-2 h-2 rounded-full flex-shrink-0",
            task.status === 'completed' ? "bg-[hsl(150,50%,40%)]" :
            task.status === 'in_progress' ? "bg-[hsl(280,40%,40%)]" :
            task.status === 'cancelled' ? "bg-[hsl(0,60%,50%)]" :
            "bg-[hsl(40,60%,50%)]"
          )} />
          <div className="truncate">
            <p className={cn(
              "font-medium truncate text-sm text-foreground",
              task.status === 'completed' && "line-through text-muted-foreground"
            )}>
              {task.title}
            </p>
            {task.dueDate && (
              <div className={cn(
                "flex items-center text-xs mt-1",
                isOverdue ? "text-destructive font-medium" : "text-muted-foreground"
              )}>
                <Calendar className="w-3 h-3 mr-1" />
                {format(parseISO(task.dueDate), "MMM d")}
              </div>
            )}
          </div>
        </div>
        {showActions && !task.isDeleted && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => handleStatusChange('completed')}
            title="Mark completed"
          >
            <CheckCircle2 className="w-4 h-4 text-muted-foreground hover:text-[hsl(150,50%,40%)]" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className={cn(
        "group p-5 rounded-xl border bg-card text-card-foreground shadow-sm transition-all hover:shadow-md",
        task.status === 'completed' && "opacity-75 bg-muted/30"
      )}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 overflow-hidden">
            <h3 className={cn(
              "font-semibold text-lg leading-tight text-foreground",
              task.status === 'completed' && "line-through text-muted-foreground"
            )}>
              {task.title}
            </h3>
            {task.description && (
              <p className="text-muted-foreground text-sm line-clamp-2 mt-2 leading-relaxed">
                {task.description}
              </p>
            )}
          </div>
          
          {showActions && (
            <div className="flex-shrink-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="-mr-2 text-muted-foreground hover:text-foreground">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {task.isDeleted ? (
                    <>
                      <DropdownMenuItem onClick={handleRestore}>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Restore
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setPermanentDeleteOpen(true)} className="text-destructive focus:text-destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Permanently Delete
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <TaskDialog task={task} trigger={
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit Task
                        </DropdownMenuItem>
                      } />
                      
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Set Status
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          <DropdownMenuRadioGroup value={task.status} onValueChange={(v) => handleStatusChange(v as Task['status'])}>
                            <DropdownMenuRadioItem value="pending">Pending</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="in_progress">In Progress</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="completed">Completed</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="cancelled">Cancelled</DropdownMenuRadioItem>
                          </DropdownMenuRadioGroup>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="text-destructive focus:text-destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Move to Trash
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
        
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <TaskStatusBadge status={task.status} />
            <TaskPriorityBadge priority={task.priority} />
          </div>
          
          {task.dueDate && (
            <div className={cn(
              "flex items-center text-sm px-2.5 py-1 rounded-md bg-muted text-muted-foreground",
              isOverdue && "bg-destructive/10 text-destructive font-medium"
            )}>
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              {format(parseISO(task.dueDate), "MMM d, yyyy")}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move to Trash</AlertDialogTitle>
            <AlertDialogDescription>
              This task will be moved to the trash. You can restore it later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              Move to Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={permanentDeleteOpen} onOpenChange={setPermanentDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently Delete</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the task.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePermanentDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              Permanently Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function TaskList({ tasks, compact = false, showActions = true }: { tasks: Task[], compact?: boolean, showActions?: boolean }) {
  return (
    <div className={cn(
      "w-full",
      !compact && "grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
    )}>
      {tasks.map(task => (
        <TaskCard key={task.id} task={task} compact={compact} showActions={showActions} />
      ))}
    </div>
  );
}
